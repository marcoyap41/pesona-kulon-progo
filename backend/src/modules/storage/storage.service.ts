import { HttpStatus, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'crypto';
import * as fs from 'fs/promises';
import * as path from 'path';
import sharp from 'sharp';
import { AppException, ErrorCode } from '../../common';
import { PrismaService } from '../../prisma/prisma.service';

export type StorageFolder = 'destinations' | 'packages' | 'villages' | 'gallery';

export interface StoredImageResult {
  originalName: string;
  mimeType: 'image/webp';
  sizeBytes: number;
  storageKey: string;
  displayUrl: string;
  thumbUrl: string;
  width: number | null;
  height: number | null;
}

export interface StorageQuotaSummary {
  totalPhotos: number;
  usedBytes: number;
  maxQuotaBytes: number;
  usedPercentage: number;
}

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private readonly localDir: string;
  private readonly publicMediaBaseUrl: string;
  private readonly maxUploadSizeBytes: number;
  private readonly maxStorageQuotaBytes: number;

  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    this.localDir =
      this.configService.get<string>('storage.localDir') ||
      path.resolve(process.cwd(), 'storage/uploads');
    this.publicMediaBaseUrl =
      this.configService.get<string>('storage.publicMediaBaseUrl') ||
      'http://localhost:4000/uploads';
    this.maxUploadSizeBytes =
      this.configService.get<number>('storage.maxUploadSizeBytes') ||
      5 * 1024 * 1024;
    this.maxStorageQuotaBytes =
      this.configService.get<number>('storage.maxStorageQuotaBytes') ||
      5 * 1024 * 1024 * 1024;
  }

  async saveImage(
    file: Express.Multer.File | undefined,
    folder: StorageFolder = 'gallery',
  ): Promise<StoredImageResult> {
    if (!file || !file.buffer || file.buffer.length === 0) {
      throw new AppException(
        ErrorCode.BAD_REQUEST,
        'File gambar wajib dipilih untuk diunggah.',
        HttpStatus.BAD_REQUEST,
      );
    }

    if (file.size > this.maxUploadSizeBytes || file.buffer.length > this.maxUploadSizeBytes) {
      const maxMb = Math.round(this.maxUploadSizeBytes / (1024 * 1024));
      throw new AppException(
        ErrorCode.PAYLOAD_TOO_LARGE,
        `Ukuran file melebihi batas maksimal ${maxMb} MB. Gunakan format JPG, PNG, atau WebP maksimal ${maxMb} MB.`,
        HttpStatus.PAYLOAD_TOO_LARGE,
      );
    }

    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext) || !ALLOWED_MIME_TYPES.has(file.mimetype)) {
      throw new AppException(
        ErrorCode.UNSUPPORTED_MEDIA_TYPE,
        'Format file tidak didukung. Hanya file gambar JPG, PNG, atau WebP (maks. 5 MB) yang diperbolehkan.',
        HttpStatus.UNSUPPORTED_MEDIA_TYPE,
      );
    }

    if (!this.hasValidImageMagicBytes(file.buffer)) {
      throw new AppException(
        ErrorCode.UNSUPPORTED_MEDIA_TYPE,
        'Isi file tidak valid atau rusak. Pastikan file benar-benar berformat JPG, PNG, atau WebP.',
        HttpStatus.UNSUPPORTED_MEDIA_TYPE,
      );
    }

    const id = randomUUID();
    const targetDir = path.join(this.localDir, folder);
    await fs.mkdir(targetDir, { recursive: true });

    const displayFilename = `${id}-display.webp`;
    const thumbFilename = `${id}-thumb.webp`;
    const displayAbsPath = path.join(targetDir, displayFilename);
    const thumbAbsPath = path.join(targetDir, thumbFilename);

    try {
      const displayInfo = await sharp(file.buffer)
        .rotate()
        .resize({
          width: 1920,
          withoutEnlargement: true,
        })
        .webp({ quality: 84 })
        .toFile(displayAbsPath);

      const thumbInfo = await sharp(file.buffer)
        .rotate()
        .resize({
          width: 480,
          withoutEnlargement: true,
        })
        .webp({ quality: 78 })
        .toFile(thumbAbsPath);

      const storageKey = `${folder}/${id}`;
      return {
        originalName: file.originalname || `${id}.webp`,
        mimeType: 'image/webp',
        sizeBytes: displayInfo.size + thumbInfo.size,
        storageKey,
        displayUrl: `${this.publicMediaBaseUrl}/${folder}/${displayFilename}`,
        thumbUrl: `${this.publicMediaBaseUrl}/${folder}/${thumbFilename}`,
        width: displayInfo.width ?? null,
        height: displayInfo.height ?? null,
      };
    } catch (err) {
      await Promise.allSettled([
        fs.unlink(displayAbsPath),
        fs.unlink(thumbAbsPath),
      ]);
      this.logger.warn(`Failed processing image upload: ${(err as Error).message}`);
      throw new AppException(
        ErrorCode.UNSUPPORTED_MEDIA_TYPE,
        'Gambar gagal diproses. Pastikan file JPG, PNG, atau WebP tidak rusak.',
        HttpStatus.UNSUPPORTED_MEDIA_TYPE,
      );
    }
  }

  async deleteByStorageKey(storageKey: string): Promise<void> {
    const normalized = storageKey.replace(/^\/+|\/+$/g, '');
    if (!normalized || normalized.includes('..')) {
      return;
    }

    const displayAbsPath = path.join(this.localDir, `${normalized}-display.webp`);
    const thumbAbsPath = path.join(this.localDir, `${normalized}-thumb.webp`);
    await Promise.allSettled([
      fs.unlink(displayAbsPath),
      fs.unlink(thumbAbsPath),
    ]);
  }

  async getStorageQuotaSummary(): Promise<StorageQuotaSummary> {
    const agg = await this.prisma.mediaAsset.aggregate({
      _sum: { sizeBytes: true },
      _count: { id: true },
    });

    const usedBytes = agg._sum.sizeBytes ?? 0;
    const totalPhotos = agg._count.id ?? 0;
    const usedPercentage =
      this.maxStorageQuotaBytes > 0
        ? Number(((usedBytes / this.maxStorageQuotaBytes) * 100).toFixed(2))
        : 0;

    return {
      totalPhotos,
      usedBytes,
      maxQuotaBytes: this.maxStorageQuotaBytes,
      usedPercentage,
    };
  }

  private hasValidImageMagicBytes(buf: Buffer): boolean {
    if (buf.length < 12) return false;

    // JPEG: FF D8 FF
    const isJpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    // PNG: 89 50 4E 47 0D 0A 1A 0A
    const isPng =
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47 &&
      buf[4] === 0x0d &&
      buf[5] === 0x0a &&
      buf[6] === 0x1a &&
      buf[7] === 0x0a;
    // WEBP: "RIFF" .... "WEBP"
    const isWebp =
      buf.toString('ascii', 0, 4) === 'RIFF' &&
      buf.toString('ascii', 8, 12) === 'WEBP';

    return isJpeg || isPng || isWebp;
  }
}
