import { HttpStatus, Injectable } from '@nestjs/common';
import { AuditAction, Prisma } from '@prisma/client';
import {
  AppException,
  AuthenticatedAdmin,
  ErrorCode,
  generateUniqueSlug,
  slugify,
} from '../../common';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { CreateFacilityDto } from './dto/create-facility.dto';
import { QueryFacilitiesDto } from './dto/query-facilities.dto';
import { UpdateFacilityDto } from './dto/update-facility.dto';

export interface FacilityResponse {
  id: string;
  slug: string;
  name: string;
  iconKey: string;
  sortOrder: number;
  destinationCount: number;
  createdAt: Date;
}

export interface RequestAuditMeta {
  ipAddress?: string | null;
  userAgent?: string | null;
}

type FacilityWithCount = Prisma.FacilityGetPayload<{
  include: { _count: { select: { destinations: true } } };
}>;

@Injectable()
export class FacilitiesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  private toFacilityResponse(row: FacilityWithCount): FacilityResponse {
    return {
      id: row.id,
      slug: row.slug,
      name: row.name,
      iconKey: row.iconKey,
      sortOrder: row.sortOrder,
      destinationCount: row._count.destinations,
      createdAt: row.createdAt,
    };
  }

  async findAll(query: QueryFacilitiesDto): Promise<FacilityResponse[]> {
    const where: Prisma.FacilityWhereInput = query.q
      ? {
          OR: [
            { name: { contains: query.q, mode: 'insensitive' } },
            { slug: { contains: query.q, mode: 'insensitive' } },
            { iconKey: { contains: query.q, mode: 'insensitive' } },
          ],
        }
      : {};

    const rows = await this.prisma.facility.findMany({
      where,
      include: { _count: { select: { destinations: true } } },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });

    return rows.map((row) => this.toFacilityResponse(row));
  }

  async create(
    dto: CreateFacilityDto,
    actor: AuthenticatedAdmin,
    reqMeta: RequestAuditMeta,
  ): Promise<FacilityResponse> {
    let slug: string;
    if (dto.slug) {
      const normalized = slugify(dto.slug).slice(0, 80);
      const exists = await this.prisma.facility.findUnique({
        where: { slug: normalized },
        select: { id: true },
      });
      if (exists) {
        throw new AppException(
          ErrorCode.CONFLICT,
          'Slug fasilitas sudah digunakan.',
          HttpStatus.CONFLICT,
          { slug: ['Slug fasilitas sudah digunakan.'] },
        );
      }
      slug = normalized;
    } else {
      const generated = await generateUniqueSlug(
        dto.name.slice(0, 72),
        async (candidate) =>
          Boolean(
            await this.prisma.facility.findUnique({
              where: { slug: candidate.slice(0, 80) },
              select: { id: true },
            }),
          ),
      );
      slug = generated.slice(0, 80);
    }

    let sortOrder: number;
    if (dto.sortOrder !== undefined) {
      sortOrder = dto.sortOrder;
    } else {
      const agg = await this.prisma.facility.aggregate({
        _max: { sortOrder: true },
      });
      sortOrder = (agg._max.sortOrder ?? 0) + 1;
    }

    const created = await this.prisma.$transaction(async (tx) => {
      const row = await tx.facility.create({
        data: {
          name: dto.name,
          slug,
          iconKey: dto.iconKey,
          sortOrder,
        },
        include: { _count: { select: { destinations: true } } },
      });

      await this.auditService.log(
        {
          actorId: actor.id,
          actorEmail: actor.email,
          actorRole: actor.role,
          action: AuditAction.CREATE,
          entityType: 'FACILITY',
          entityId: row.id,
          summary: `Menambahkan fasilitas "${row.name}" (${row.slug})`,
          changes: {
            after: {
              id: row.id,
              name: row.name,
              slug: row.slug,
              iconKey: row.iconKey,
              sortOrder: row.sortOrder,
            },
          },
          ipAddress: reqMeta.ipAddress,
          userAgent: reqMeta.userAgent,
        },
        tx,
      );

      return row;
    });

    return this.toFacilityResponse(created);
  }

  async update(
    id: string,
    dto: UpdateFacilityDto,
    actor: AuthenticatedAdmin,
    reqMeta: RequestAuditMeta,
  ): Promise<FacilityResponse> {
    const existing = await this.prisma.facility.findUnique({
      where: { id },
      include: { _count: { select: { destinations: true } } },
    });

    if (!existing) {
      throw new AppException(
        ErrorCode.NOT_FOUND,
        'Fasilitas tidak ditemukan.',
        HttpStatus.NOT_FOUND,
      );
    }

    const updateData: Prisma.FacilityUpdateInput = {};

    if (dto.name !== undefined) {
      updateData.name = dto.name;
    }
    if (dto.iconKey !== undefined) {
      updateData.iconKey = dto.iconKey;
    }
    if (dto.sortOrder !== undefined) {
      updateData.sortOrder = dto.sortOrder;
    }
    if (dto.slug !== undefined) {
      const nextSlug = slugify(dto.slug).slice(0, 80);
      if (nextSlug !== existing.slug) {
        const conflict = await this.prisma.facility.findUnique({
          where: { slug: nextSlug },
          select: { id: true },
        });
        if (conflict && conflict.id !== existing.id) {
          throw new AppException(
            ErrorCode.CONFLICT,
            'Slug fasilitas sudah digunakan.',
            HttpStatus.CONFLICT,
            { slug: ['Slug fasilitas sudah digunakan.'] },
          );
        }
      }
      updateData.slug = nextSlug;
    }

    if (Object.keys(updateData).length === 0) {
      return this.toFacilityResponse(existing);
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const row = await tx.facility.update({
        where: { id },
        data: updateData,
        include: { _count: { select: { destinations: true } } },
      });

      await this.auditService.log(
        {
          actorId: actor.id,
          actorEmail: actor.email,
          actorRole: actor.role,
          action: AuditAction.UPDATE,
          entityType: 'FACILITY',
          entityId: row.id,
          summary: `Memperbarui fasilitas "${row.name}" (${row.slug})`,
          changes: {
            before: {
              id: existing.id,
              name: existing.name,
              slug: existing.slug,
              iconKey: existing.iconKey,
              sortOrder: existing.sortOrder,
            },
            after: {
              id: row.id,
              name: row.name,
              slug: row.slug,
              iconKey: row.iconKey,
              sortOrder: row.sortOrder,
            },
          },
          ipAddress: reqMeta.ipAddress,
          userAgent: reqMeta.userAgent,
        },
        tx,
      );

      return row;
    });

    return this.toFacilityResponse(updated);
  }

  async remove(
    id: string,
    actor: AuthenticatedAdmin,
    reqMeta: RequestAuditMeta,
  ): Promise<{ id: string; slug: string; name: string }> {
    const existing = await this.prisma.facility.findUnique({
      where: { id },
      include: { _count: { select: { destinations: true } } },
    });

    if (!existing) {
      throw new AppException(
        ErrorCode.NOT_FOUND,
        'Fasilitas tidak ditemukan.',
        HttpStatus.NOT_FOUND,
      );
    }

    if (existing._count.destinations > 0) {
      throw new AppException(
        ErrorCode.CONFLICT,
        `Fasilitas "${existing.name}" tidak dapat dihapus karena masih digunakan oleh ${existing._count.destinations} destinasi.`,
        HttpStatus.CONFLICT,
      );
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.facility.delete({ where: { id } });

      await this.auditService.log(
        {
          actorId: actor.id,
          actorEmail: actor.email,
          actorRole: actor.role,
          action: AuditAction.DELETE,
          entityType: 'FACILITY',
          entityId: existing.id,
          summary: `Menghapus fasilitas "${existing.name}" (${existing.slug})`,
          changes: {
            before: {
              id: existing.id,
              name: existing.name,
              slug: existing.slug,
              iconKey: existing.iconKey,
              sortOrder: existing.sortOrder,
            },
          },
          ipAddress: reqMeta.ipAddress,
          userAgent: reqMeta.userAgent,
        },
        tx,
      );
    });

    return {
      id: existing.id,
      slug: existing.slug,
      name: existing.name,
    };
  }
}
