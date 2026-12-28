import { HttpStatus, Injectable, Logger } from '@nestjs/common';
import {
  AuditAction,
  Prisma,
  PublishStatus,
  VillageClassification,
} from '@prisma/client';
import {
  AppException,
  AuthenticatedAdmin,
  buildPaginationMeta,
  ErrorCode,
  generateUniqueSlug,
  getPaginationParams,
  slugify,
} from '../../common';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { StorageService } from '../storage/storage.service';
import { CreateTourismVillageDto } from './dto/create-tourism-village.dto';
import { QueryAdminTourismVillagesDto } from './dto/query-admin-tourism-villages.dto';
import { QueryPublicTourismVillagesDto } from './dto/query-public-tourism-villages.dto';
import { UpdateTourismVillageStatusDto } from './dto/update-tourism-village-status.dto';
import { UpdateTourismVillageDto } from './dto/update-tourism-village.dto';
import {
  ADMIN_TOURISM_VILLAGE_DETAIL_INCLUDE,
  ADMIN_TOURISM_VILLAGE_LIST_SELECT,
  PUBLIC_TOURISM_VILLAGE_CARD_SELECT,
  PUBLIC_TOURISM_VILLAGE_DETAIL_INCLUDE,
  toAdminTourismVillageDetail,
  toAdminTourismVillageListItem,
  toPublicTourismVillageCard,
  toPublicTourismVillageDetail,
} from './tourism-villages.mapper';

export interface RequestAuditMeta {
  ipAddress?: string | null;
  userAgent?: string | null;
}

@Injectable()
export class TourismVillagesService {
  private readonly logger = new Logger(TourismVillagesService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
    private readonly storageService: StorageService,
  ) {}

  // ===========================================================================
  // PUBLIC QUERIES
  // ===========================================================================

  async findPublicList(query: QueryPublicTourismVillagesDto) {
    const { page, limit, skip, take } = getPaginationParams(
      query.page,
      query.limit,
    );

    const where: Prisma.TourismVillageWhereInput = {
      publishStatus: PublishStatus.PUBLISHED,
      ...(query.classification ? { classification: query.classification } : {}),
      ...(query.kapanewon
        ? { kapanewon: { equals: query.kapanewon, mode: 'insensitive' } }
        : {}),
      ...(query.q
        ? {
            OR: [
              { name: { contains: query.q, mode: 'insensitive' } },
              { tagline: { contains: query.q, mode: 'insensitive' } },
              { kapanewon: { contains: query.q, mode: 'insensitive' } },
              { kalurahan: { contains: query.q, mode: 'insensitive' } },
              { managerName: { contains: query.q, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const orderBy: Prisma.TourismVillageOrderByWithRelationInput[] =
      query.sort === 'name_asc'
        ? [{ name: 'asc' }]
        : query.sort === 'newest'
          ? [{ publishedAt: 'desc' }, { createdAt: 'desc' }]
          : [{ classification: 'desc' }, { name: 'asc' }];

    const [rows, totalItems] = await Promise.all([
      this.prisma.tourismVillage.findMany({
        where,
        select: PUBLIC_TOURISM_VILLAGE_CARD_SELECT,
        orderBy,
        skip,
        take,
      }),
      this.prisma.tourismVillage.count({ where }),
    ]);

    return {
      data: rows.map(toPublicTourismVillageCard),
      meta: buildPaginationMeta(totalItems, page, limit),
    };
  }

  async findPublicBySlug(slug: string) {
    const row = await this.prisma.tourismVillage.findFirst({
      where: {
        slug,
        publishStatus: PublishStatus.PUBLISHED,
      },
      include: PUBLIC_TOURISM_VILLAGE_DETAIL_INCLUDE,
    });

    if (!row) {
      throw new AppException(
        ErrorCode.NOT_FOUND,
        'Desa wisata tidak ditemukan.',
        HttpStatus.NOT_FOUND,
      );
    }

    return toPublicTourismVillageDetail(row);
  }

  // ===========================================================================
  // ADMIN QUERIES & MUTATIONS
  // ===========================================================================

  async findAdminList(query: QueryAdminTourismVillagesDto) {
    const { page, limit, skip, take } = getPaginationParams(
      query.page,
      query.limit,
    );

    const where: Prisma.TourismVillageWhereInput = {
      ...(query.classification ? { classification: query.classification } : {}),
      ...(query.publishStatus ? { publishStatus: query.publishStatus } : {}),
      ...(query.kapanewon
        ? { kapanewon: { equals: query.kapanewon, mode: 'insensitive' } }
        : {}),
      ...(query.q
        ? {
            OR: [
              { name: { contains: query.q, mode: 'insensitive' } },
              { slug: { contains: query.q, mode: 'insensitive' } },
              { kapanewon: { contains: query.q, mode: 'insensitive' } },
              { kalurahan: { contains: query.q, mode: 'insensitive' } },
              { managerName: { contains: query.q, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const orderBy: Prisma.TourismVillageOrderByWithRelationInput[] =
      query.sort === 'name_asc'
        ? [{ name: 'asc' }]
        : query.sort === 'classification_desc'
          ? [{ classification: 'desc' }, { name: 'asc' }]
          : [{ contentUpdatedAt: 'desc' }, { updatedAt: 'desc' }];

    const [
      rows,
      totalItems,
      totalVillages,
      mandiriCount,
      publishedCount,
    ] = await Promise.all([
      this.prisma.tourismVillage.findMany({
        where,
        select: ADMIN_TOURISM_VILLAGE_LIST_SELECT,
        orderBy,
        skip,
        take,
      }),
      this.prisma.tourismVillage.count({ where }),
      this.prisma.tourismVillage.count(),
      this.prisma.tourismVillage.count({
        where: { classification: VillageClassification.MANDIRI },
      }),
      this.prisma.tourismVillage.count({
        where: { publishStatus: PublishStatus.PUBLISHED },
      }),
    ]);

    const publishedPercentage =
      totalVillages === 0
        ? 0
        : Math.round((publishedCount / totalVillages) * 100);

    return {
      data: rows.map(toAdminTourismVillageListItem),
      meta: {
        ...buildPaginationMeta(totalItems, page, limit),
        summary: {
          totalVillages,
          mandiriCount,
          publishedCount,
          publishedPercentage,
        },
      },
    };
  }

  async findAdminById(id: string) {
    const row = await this.prisma.tourismVillage.findUnique({
      where: { id },
      include: ADMIN_TOURISM_VILLAGE_DETAIL_INCLUDE,
    });

    if (!row) {
      throw new AppException(
        ErrorCode.NOT_FOUND,
        'Desa wisata tidak ditemukan.',
        HttpStatus.NOT_FOUND,
      );
    }

    return toAdminTourismVillageDetail(row);
  }

  async create(
    dto: CreateTourismVillageDto,
    actor: AuthenticatedAdmin,
    reqMeta: RequestAuditMeta,
  ) {
    const slug = await this.resolveCreateSlug(dto.slug, dto.name);
    await this.validateCoverAssetId(dto.coverAssetId);

    const publishStatus = dto.publishStatus ?? PublishStatus.DRAFT;
    const now = new Date();

    const created = await this.prisma.$transaction(async (tx) => {
      const row = await tx.tourismVillage.create({
        data: {
          slug,
          name: dto.name,
          tagline: dto.tagline ?? null,
          classification:
            dto.classification ?? VillageClassification.BERKEMBANG,
          kapanewon: dto.kapanewon ?? null,
          kalurahan: dto.kalurahan ?? null,
          address: dto.address ?? null,
          latitude: dto.latitude ?? null,
          longitude: dto.longitude ?? null,
          description: dto.description ?? null,
          attractions: dto.attractions ?? [],
          localProducts: dto.localProducts ?? [],
          managerName: dto.managerName ?? null,
          contactWhatsapp: dto.contactWhatsapp ?? null,
          instagramUrl: dto.instagramUrl ?? null,
          coverAssetId: dto.coverAssetId ?? null,
          infoSource: dto.infoSource ?? null,
          publishStatus,
          publishedAt: publishStatus === PublishStatus.PUBLISHED ? now : null,
          contentUpdatedAt: now,
          updatedById: actor.id,
        },
        include: ADMIN_TOURISM_VILLAGE_DETAIL_INCLUDE,
      });

      await this.auditService.log(
        {
          actorId: actor.id,
          actorEmail: actor.email,
          actorRole: actor.role,
          action: AuditAction.CREATE,
          entityType: 'TOURISM_VILLAGE',
          entityId: row.id,
          summary: `Menambahkan desa wisata "${row.name}" (${row.slug})`,
          changes: {
            after: {
              id: row.id,
              slug: row.slug,
              name: row.name,
              classification: row.classification,
              publishStatus: row.publishStatus,
            },
          },
          ipAddress: reqMeta.ipAddress,
          userAgent: reqMeta.userAgent,
        },
        tx,
      );

      return row;
    });

    return toAdminTourismVillageDetail(created);
  }

  async update(
    id: string,
    dto: UpdateTourismVillageDto,
    actor: AuthenticatedAdmin,
    reqMeta: RequestAuditMeta,
  ) {
    const existing = await this.prisma.tourismVillage.findUnique({
      where: { id },
      select: {
        id: true,
        slug: true,
        name: true,
        classification: true,
        publishStatus: true,
        publishedAt: true,
      },
    });

    if (!existing) {
      throw new AppException(
        ErrorCode.NOT_FOUND,
        'Desa wisata tidak ditemukan.',
        HttpStatus.NOT_FOUND,
      );
    }

    const updateData: Prisma.TourismVillageUncheckedUpdateInput = {};

    if (dto.slug !== undefined) {
      const normalizedSlug = slugify(dto.slug).slice(0, 160);
      if (normalizedSlug !== existing.slug) {
        const conflict = await this.prisma.tourismVillage.findUnique({
          where: { slug: normalizedSlug },
          select: { id: true },
        });
        if (conflict && conflict.id !== existing.id) {
          throw new AppException(
            ErrorCode.CONFLICT,
            'Slug desa wisata sudah digunakan.',
            HttpStatus.CONFLICT,
            { slug: ['Slug desa wisata sudah digunakan.'] },
          );
        }
      }
      updateData.slug = normalizedSlug;
    }

    await this.validateCoverAssetId(dto.coverAssetId);

    if (dto.name !== undefined) updateData.name = dto.name;
    if (dto.tagline !== undefined) updateData.tagline = dto.tagline;
    if (dto.classification !== undefined)
      updateData.classification = dto.classification;
    if (dto.kapanewon !== undefined) updateData.kapanewon = dto.kapanewon;
    if (dto.kalurahan !== undefined) updateData.kalurahan = dto.kalurahan;
    if (dto.address !== undefined) updateData.address = dto.address;
    if (dto.latitude !== undefined) updateData.latitude = dto.latitude;
    if (dto.longitude !== undefined) updateData.longitude = dto.longitude;
    if (dto.description !== undefined) updateData.description = dto.description;
    if (dto.attractions !== undefined) updateData.attractions = dto.attractions;
    if (dto.localProducts !== undefined)
      updateData.localProducts = dto.localProducts;
    if (dto.managerName !== undefined) updateData.managerName = dto.managerName;
    if (dto.contactWhatsapp !== undefined)
      updateData.contactWhatsapp = dto.contactWhatsapp;
    if (dto.instagramUrl !== undefined)
      updateData.instagramUrl = dto.instagramUrl;
    if (dto.coverAssetId !== undefined)
      updateData.coverAssetId = dto.coverAssetId;
    if (dto.infoSource !== undefined) updateData.infoSource = dto.infoSource;

    const now = new Date();
    if (dto.publishStatus !== undefined) {
      updateData.publishStatus = dto.publishStatus;
      if (
        dto.publishStatus === PublishStatus.PUBLISHED &&
        existing.publishedAt === null
      ) {
        updateData.publishedAt = now;
      }
    }

    updateData.contentUpdatedAt = now;
    updateData.updatedById = actor.id;

    const updated = await this.prisma.$transaction(async (tx) => {
      const row = await tx.tourismVillage.update({
        where: { id },
        data: updateData,
        include: ADMIN_TOURISM_VILLAGE_DETAIL_INCLUDE,
      });

      await this.auditService.log(
        {
          actorId: actor.id,
          actorEmail: actor.email,
          actorRole: actor.role,
          action: AuditAction.UPDATE,
          entityType: 'TOURISM_VILLAGE',
          entityId: row.id,
          summary: `Memperbarui desa wisata "${row.name}" (${row.slug})`,
          changes: {
            updatedFields: Object.keys(dto),
            before: {
              name: existing.name,
              slug: existing.slug,
              classification: existing.classification,
              publishStatus: existing.publishStatus,
            },
            after: {
              name: row.name,
              slug: row.slug,
              classification: row.classification,
              publishStatus: row.publishStatus,
            },
          },
          ipAddress: reqMeta.ipAddress,
          userAgent: reqMeta.userAgent,
        },
        tx,
      );

      return row;
    });

    return toAdminTourismVillageDetail(updated);
  }

  async updateStatus(
    id: string,
    dto: UpdateTourismVillageStatusDto,
    actor: AuthenticatedAdmin,
    reqMeta: RequestAuditMeta,
  ) {
    const existing = await this.prisma.tourismVillage.findUnique({
      where: { id },
      select: {
        id: true,
        slug: true,
        name: true,
        publishStatus: true,
        publishedAt: true,
      },
    });

    if (!existing) {
      throw new AppException(
        ErrorCode.NOT_FOUND,
        'Desa wisata tidak ditemukan.',
        HttpStatus.NOT_FOUND,
      );
    }

    const now = new Date();
    const updated = await this.prisma.$transaction(async (tx) => {
      const row = await tx.tourismVillage.update({
        where: { id },
        data: {
          publishStatus: dto.publishStatus,
          ...(dto.publishStatus === PublishStatus.PUBLISHED &&
          existing.publishedAt === null
            ? { publishedAt: now }
            : {}),
          contentUpdatedAt: now,
          updatedById: actor.id,
        },
        select: {
          id: true,
          slug: true,
          name: true,
          publishStatus: true,
          publishedAt: true,
          contentUpdatedAt: true,
        },
      });

      await this.auditService.log(
        {
          actorId: actor.id,
          actorEmail: actor.email,
          actorRole: actor.role,
          action: AuditAction.STATUS_CHANGE,
          entityType: 'TOURISM_VILLAGE',
          entityId: row.id,
          summary: `Mengubah status desa wisata "${row.name}" menjadi ${row.publishStatus}`,
          changes: {
            before: { publishStatus: existing.publishStatus },
            after: { publishStatus: row.publishStatus },
          },
          ipAddress: reqMeta.ipAddress,
          userAgent: reqMeta.userAgent,
        },
        tx,
      );

      return row;
    });

    return updated;
  }

  async getDeleteImpact(id: string) {
    const existing = await this.prisma.tourismVillage.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        _count: {
          select: {
            galleryItems: true,
          },
        },
      },
    });

    if (!existing) {
      throw new AppException(
        ErrorCode.NOT_FOUND,
        'Desa wisata tidak ditemukan.',
        HttpStatus.NOT_FOUND,
      );
    }

    return {
      tourismVillageId: existing.id,
      name: existing.name,
      galleryCount: existing._count.galleryItems,
    };
  }

  async remove(
    id: string,
    actor: AuthenticatedAdmin,
    reqMeta: RequestAuditMeta,
  ) {
    const existing = await this.prisma.tourismVillage.findUnique({
      where: { id },
      select: {
        id: true,
        slug: true,
        name: true,
        coverAssetId: true,
        galleryItems: { select: { mediaAssetId: true } },
        _count: {
          select: {
            galleryItems: true,
          },
        },
      },
    });

    if (!existing) {
      throw new AppException(
        ErrorCode.NOT_FOUND,
        'Desa wisata tidak ditemukan.',
        HttpStatus.NOT_FOUND,
      );
    }

    const candidateAssetIds = Array.from(
      new Set(
        [
          existing.coverAssetId,
          ...existing.galleryItems.map((g) => g.mediaAssetId),
        ].filter((assetId): assetId is string => Boolean(assetId)),
      ),
    );

    await this.prisma.$transaction(async (tx) => {
      await tx.tourismVillage.delete({ where: { id } });

      await this.auditService.log(
        {
          actorId: actor.id,
          actorEmail: actor.email,
          actorRole: actor.role,
          action: AuditAction.DELETE,
          entityType: 'TOURISM_VILLAGE',
          entityId: existing.id,
          summary: `Menghapus desa wisata "${existing.name}" (${existing.slug})`,
          changes: {
            before: {
              id: existing.id,
              slug: existing.slug,
              name: existing.name,
              deletedRelationsCount: {
                galleryCount: existing._count.galleryItems,
              },
            },
          },
          ipAddress: reqMeta.ipAddress,
          userAgent: reqMeta.userAgent,
        },
        tx,
      );
    });

    await this.cleanupOrphanMediaAssets(candidateAssetIds);

    return {
      id: existing.id,
      slug: existing.slug,
      name: existing.name,
    };
  }

  // ===========================================================================
  // INTERNAL HELPERS
  // ===========================================================================

  private async resolveCreateSlug(
    rawSlug: string | undefined,
    name: string,
  ): Promise<string> {
    if (rawSlug) {
      const normalized = slugify(rawSlug).slice(0, 160);
      const exists = await this.prisma.tourismVillage.findUnique({
        where: { slug: normalized },
        select: { id: true },
      });
      if (exists) {
        throw new AppException(
          ErrorCode.CONFLICT,
          'Slug desa wisata sudah digunakan.',
          HttpStatus.CONFLICT,
          { slug: ['Slug desa wisata sudah digunakan.'] },
        );
      }
      return normalized;
    }

    const generated = await generateUniqueSlug(
      name.slice(0, 150),
      async (candidate) =>
        Boolean(
          await this.prisma.tourismVillage.findUnique({
            where: { slug: candidate.slice(0, 160) },
            select: { id: true },
          }),
        ),
    );
    return generated.slice(0, 160);
  }

  private async validateCoverAssetId(
    coverAssetId?: string | null,
  ): Promise<void> {
    if (!coverAssetId) return;

    const found = await this.prisma.mediaAsset.findUnique({
      where: { id: coverAssetId },
      select: { id: true },
    });

    if (!found) {
      throw new AppException(
        ErrorCode.BAD_REQUEST,
        'Media cover tidak ditemukan.',
        HttpStatus.BAD_REQUEST,
        { coverAssetId: ['Media cover tidak ditemukan.'] },
      );
    }
  }

  private async cleanupOrphanMediaAssets(candidateIds: string[]): Promise<void> {
    if (candidateIds.length === 0) return;

    try {
      const assets = await this.prisma.mediaAsset.findMany({
        where: { id: { in: candidateIds } },
        select: {
          id: true,
          storageKey: true,
          _count: {
            select: {
              destinationCovers: true,
              activityImages: true,
              packageCovers: true,
              itineraryImages: true,
              villageCovers: true,
              galleryItems: true,
            },
          },
        },
      });

      const orphans = assets.filter(
        (asset) =>
          asset._count.destinationCovers === 0 &&
          asset._count.activityImages === 0 &&
          asset._count.packageCovers === 0 &&
          asset._count.itineraryImages === 0 &&
          asset._count.villageCovers === 0 &&
          asset._count.galleryItems === 0,
      );

      if (orphans.length === 0) return;

      await this.prisma.mediaAsset.deleteMany({
        where: { id: { in: orphans.map((o) => o.id) } },
      });

      await Promise.allSettled(
        orphans.map((o) =>
          this.storageService.deleteByStorageKey(o.storageKey),
        ),
      );
    } catch (err) {
      this.logger.warn(
        `Gagal membersihkan media asset yatim pasca hapus desa wisata: ${(err as Error).message}`,
      );
    }
  }
}
