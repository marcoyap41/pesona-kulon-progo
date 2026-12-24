import { HttpStatus, Injectable, Logger } from '@nestjs/common';
import {
  AuditAction,
  Prisma,
  PublishStatus,
  StatPublicationStatus,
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
import {
  ADMIN_DESTINATION_DETAIL_INCLUDE,
  ADMIN_DESTINATION_LIST_SELECT,
  PUBLIC_DESTINATION_CARD_SELECT,
  PUBLIC_DESTINATION_DETAIL_INCLUDE,
  toAdminDestinationDetail,
  toAdminDestinationListItem,
  toPublicDestinationCard,
  toPublicDestinationDetail,
} from './destinations.mapper';
import { CreateDestinationDto } from './dto/create-destination.dto';
import { DestinationActivityDto } from './dto/destination-activity.dto';
import { QueryAdminDestinationsDto } from './dto/query-admin-destinations.dto';
import { QueryPublicDestinationsDto } from './dto/query-public-destinations.dto';
import { UpdateDestinationStatusDto } from './dto/update-destination-status.dto';
import { UpdateDestinationDto } from './dto/update-destination.dto';

export interface RequestAuditMeta {
  ipAddress?: string | null;
  userAgent?: string | null;
}

@Injectable()
export class DestinationsService {
  private readonly logger = new Logger(DestinationsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
    private readonly storageService: StorageService,
  ) {}

  // ===========================================================================
  // PUBLIC QUERIES
  // ===========================================================================

  async findPublicList(query: QueryPublicDestinationsDto) {
    const { page, limit, skip, take } = getPaginationParams(
      query.page,
      query.limit,
    );

    const where: Prisma.DestinationWhereInput = {
      publishStatus: PublishStatus.PUBLISHED,
      ...(query.category
        ? { category: { equals: query.category, mode: 'insensitive' } }
        : {}),
      ...(query.kapanewon
        ? { kapanewon: { equals: query.kapanewon, mode: 'insensitive' } }
        : {}),
      ...(query.isRetribution !== undefined
        ? { isRetribution: query.isRetribution }
        : {}),
      ...(query.q
        ? {
            OR: [
              { name: { contains: query.q, mode: 'insensitive' } },
              { shortSummary: { contains: query.q, mode: 'insensitive' } },
              { kapanewon: { contains: query.q, mode: 'insensitive' } },
              { category: { contains: query.q, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const orderBy: Prisma.DestinationOrderByWithRelationInput[] =
      query.sort === 'name_asc'
        ? [{ name: 'asc' }]
        : query.sort === 'newest'
          ? [{ publishedAt: 'desc' }, { createdAt: 'desc' }]
          : [{ sortOrder: 'asc' }, { name: 'asc' }];

    const [rows, totalItems] = await Promise.all([
      this.prisma.destination.findMany({
        where,
        select: PUBLIC_DESTINATION_CARD_SELECT,
        orderBy,
        skip,
        take,
      }),
      this.prisma.destination.count({ where }),
    ]);

    return {
      data: rows.map(toPublicDestinationCard),
      meta: buildPaginationMeta(totalItems, page, limit),
    };
  }

  async findPublicBySlug(slug: string) {
    const destination = await this.prisma.destination.findFirst({
      where: {
        slug,
        publishStatus: PublishStatus.PUBLISHED,
      },
      include: PUBLIC_DESTINATION_DETAIL_INCLUDE,
    });

    if (!destination) {
      throw new AppException(
        ErrorCode.NOT_FOUND,
        'Objek wisata tidak ditemukan.',
        HttpStatus.NOT_FOUND,
      );
    }

    const latestVisitStat = await this.prisma.monthlyVisitStat.findFirst({
      where: {
        destinationId: destination.id,
        publicationStatus: StatPublicationStatus.PUBLIC,
      },
      orderBy: [{ year: 'desc' }, { month: 'desc' }],
    });

    return toPublicDestinationDetail(destination, latestVisitStat);
  }

  // ===========================================================================
  // ADMIN QUERIES & MUTATIONS
  // ===========================================================================

  async findAdminList(query: QueryAdminDestinationsDto) {
    const { page, limit, skip, take } = getPaginationParams(
      query.page,
      query.limit,
    );

    const where: Prisma.DestinationWhereInput = {
      ...(query.category
        ? { category: { equals: query.category, mode: 'insensitive' } }
        : {}),
      ...(query.publishStatus ? { publishStatus: query.publishStatus } : {}),
      ...(query.needsUpdate !== undefined
        ? { needsUpdate: query.needsUpdate }
        : {}),
      ...(query.isRetribution !== undefined
        ? { isRetribution: query.isRetribution }
        : {}),
      ...(query.q
        ? {
            OR: [
              { name: { contains: query.q, mode: 'insensitive' } },
              { code: { contains: query.q, mode: 'insensitive' } },
              { slug: { contains: query.q, mode: 'insensitive' } },
              { kapanewon: { contains: query.q, mode: 'insensitive' } },
              { category: { contains: query.q, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const orderBy: Prisma.DestinationOrderByWithRelationInput[] =
      query.sort === 'name_asc'
        ? [{ name: 'asc' }]
        : query.sort === 'code_asc'
          ? [{ code: 'asc' }]
          : [{ contentUpdatedAt: 'desc' }, { updatedAt: 'desc' }];

    const [
      rows,
      totalItems,
      totalAll,
      publishedCount,
      needsUpdateCount,
    ] = await Promise.all([
      this.prisma.destination.findMany({
        where,
        select: ADMIN_DESTINATION_LIST_SELECT,
        orderBy,
        skip,
        take,
      }),
      this.prisma.destination.count({ where }),
      this.prisma.destination.count(),
      this.prisma.destination.count({
        where: { publishStatus: PublishStatus.PUBLISHED },
      }),
      this.prisma.destination.count({
        where: { needsUpdate: true },
      }),
    ]);

    return {
      data: rows.map(toAdminDestinationListItem),
      meta: {
        ...buildPaginationMeta(totalItems, page, limit),
        summary: {
          total: totalAll,
          published: publishedCount,
          needsUpdate: needsUpdateCount,
        },
      },
    };
  }

  async findAdminById(id: string) {
    const row = await this.prisma.destination.findUnique({
      where: { id },
      include: ADMIN_DESTINATION_DETAIL_INCLUDE,
    });

    if (!row) {
      throw new AppException(
        ErrorCode.NOT_FOUND,
        'Destinasi tidak ditemukan.',
        HttpStatus.NOT_FOUND,
      );
    }

    return toAdminDestinationDetail(row);
  }

  async create(
    dto: CreateDestinationDto,
    actor: AuthenticatedAdmin,
    reqMeta: RequestAuditMeta,
  ) {
    const code = await this.resolveCreateCode(dto.code);
    const slug = await this.resolveCreateSlug(dto.slug, dto.name);

    const uniqueFacilityIds =
      dto.facilityIds !== undefined
        ? Array.from(new Set(dto.facilityIds))
        : undefined;

    await this.validateFacilityIds(uniqueFacilityIds);
    await this.validateMediaAssetIds(dto.coverAssetId, dto.activities);

    const publishStatus = dto.publishStatus ?? PublishStatus.DRAFT;
    const now = new Date();

    const created = await this.prisma.$transaction(async (tx) => {
      const row = await tx.destination.create({
        data: {
          code,
          slug,
          name: dto.name,
          category: dto.category,
          subCategory: dto.subCategory ?? null,
          tagline: dto.tagline ?? null,
          badgeLabel: dto.badgeLabel ?? null,
          shortSummary: dto.shortSummary ?? null,
          description: dto.description ?? null,
          isRetribution: dto.isRetribution ?? false,
          isFeatured: dto.isFeatured ?? false,
          sortOrder: dto.sortOrder ?? 0,
          address: dto.address ?? null,
          kalurahan: dto.kalurahan ?? null,
          kapanewon: dto.kapanewon ?? null,
          regency: dto.regency ?? 'Kulon Progo',
          googleMapsUrl: dto.googleMapsUrl ?? null,
          latitude: dto.latitude ?? null,
          longitude: dto.longitude ?? null,
          ticketDomesticIdr: dto.ticketDomesticIdr ?? null,
          ticketForeignIdr: dto.ticketForeignIdr ?? null,
          ticketUnit:
            dto.ticketUnit !== undefined ? dto.ticketUnit : 'Per Orang',
          ticketEffectiveAt: dto.ticketEffectiveAt
            ? new Date(dto.ticketEffectiveAt)
            : null,
          ticketNotes: dto.ticketNotes ?? null,
          parkingMotorIdr: dto.parkingMotorIdr ?? null,
          parkingCarIdr: dto.parkingCarIdr ?? null,
          operatingDays: dto.operatingDays ?? null,
          openTime: dto.openTime ?? null,
          closeTime: dto.closeTime ?? null,
          managerName: dto.managerName ?? null,
          contactPhone: dto.contactPhone ?? null,
          contactWhatsapp: dto.contactWhatsapp ?? null,
          contactEmail: dto.contactEmail ?? null,
          instagramHandle: dto.instagramHandle ?? null,
          instagramUrl: dto.instagramUrl ?? null,
          websiteUrl: dto.websiteUrl ?? null,
          externalReviewUrl: dto.externalReviewUrl ?? null,
          accessDescription: dto.accessDescription ?? null,
          transportOptions: dto.transportOptions ?? null,
          roadCondition: dto.roadCondition ?? null,
          visitorTips: dto.visitorTips ?? null,
          coverAssetId: dto.coverAssetId ?? null,
          coverCaption: dto.coverCaption ?? null,
          coverAltText: dto.coverAltText ?? null,
          metaTitle: dto.metaTitle ?? null,
          metaDescription: dto.metaDescription ?? null,
          metaKeywords: dto.metaKeywords ?? null,
          infoSource: dto.infoSource ?? null,
          publishStatus,
          needsUpdate: dto.needsUpdate ?? false,
          publishedAt: publishStatus === PublishStatus.PUBLISHED ? now : null,
          contentUpdatedAt: now,
          updatedById: actor.id,
          ...(uniqueFacilityIds && uniqueFacilityIds.length > 0
            ? {
                facilities: {
                  create: uniqueFacilityIds.map((facilityId) => ({
                    facilityId,
                  })),
                },
              }
            : {}),
          ...(dto.activities && dto.activities.length > 0
            ? {
                activities: {
                  create: dto.activities.map((act, index) => ({
                    title: act.title,
                    description: act.description ?? null,
                    imageAssetId: act.imageAssetId ?? null,
                    sortOrder: act.sortOrder ?? index,
                  })),
                },
              }
            : {}),
        },
        include: ADMIN_DESTINATION_DETAIL_INCLUDE,
      });

      await this.auditService.log(
        {
          actorId: actor.id,
          actorEmail: actor.email,
          actorRole: actor.role,
          action: AuditAction.CREATE,
          entityType: 'DESTINATION',
          entityId: row.id,
          summary: `Menambahkan destinasi "${row.name}" (${row.code})`,
          changes: {
            after: {
              id: row.id,
              code: row.code,
              slug: row.slug,
              name: row.name,
              category: row.category,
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

    return toAdminDestinationDetail(created);
  }

  async update(
    id: string,
    dto: UpdateDestinationDto,
    actor: AuthenticatedAdmin,
    reqMeta: RequestAuditMeta,
  ) {
    const existing = await this.prisma.destination.findUnique({
      where: { id },
      include: {
        activities: { select: { id: true } },
      },
    });

    if (!existing) {
      throw new AppException(
        ErrorCode.NOT_FOUND,
        'Destinasi tidak ditemukan.',
        HttpStatus.NOT_FOUND,
      );
    }

    const updateData: Prisma.DestinationUncheckedUpdateInput = {};

    if (dto.code !== undefined) {
      const normalizedCode = dto.code.toUpperCase();
      if (normalizedCode !== existing.code) {
        const conflict = await this.prisma.destination.findUnique({
          where: { code: normalizedCode },
          select: { id: true },
        });
        if (conflict && conflict.id !== existing.id) {
          throw new AppException(
            ErrorCode.CONFLICT,
            'Kode destinasi sudah digunakan.',
            HttpStatus.CONFLICT,
            { code: ['Kode destinasi sudah digunakan.'] },
          );
        }
      }
      updateData.code = normalizedCode;
    }

    if (dto.slug !== undefined) {
      const normalizedSlug = slugify(dto.slug).slice(0, 160);
      if (normalizedSlug !== existing.slug) {
        const conflict = await this.prisma.destination.findUnique({
          where: { slug: normalizedSlug },
          select: { id: true },
        });
        if (conflict && conflict.id !== existing.id) {
          throw new AppException(
            ErrorCode.CONFLICT,
            'Slug destinasi sudah digunakan.',
            HttpStatus.CONFLICT,
            { slug: ['Slug destinasi sudah digunakan.'] },
          );
        }
      }
      updateData.slug = normalizedSlug;
    }

    const uniqueFacilityIds =
      dto.facilityIds !== undefined
        ? Array.from(new Set(dto.facilityIds))
        : undefined;

    await this.validateFacilityIds(uniqueFacilityIds);
    await this.validateMediaAssetIds(dto.coverAssetId, dto.activities);

    if (dto.activities !== undefined) {
      const existingActivityIds = new Set(existing.activities.map((a) => a.id));
      const invalidIds = dto.activities
        .filter((a) => a.id !== undefined && !existingActivityIds.has(a.id))
        .map((a) => a.id as string);
      if (invalidIds.length > 0) {
        throw new AppException(
          ErrorCode.BAD_REQUEST,
          'Terdapat ID aktivitas yang tidak dimiliki destinasi ini.',
          HttpStatus.BAD_REQUEST,
          {
            activities: [
              `ID aktivitas tidak valid untuk destinasi ini: ${invalidIds.join(', ')}`,
            ],
          },
        );
      }
    }

    if (dto.name !== undefined) updateData.name = dto.name;
    if (dto.category !== undefined) updateData.category = dto.category;
    if (dto.subCategory !== undefined) updateData.subCategory = dto.subCategory;
    if (dto.tagline !== undefined) updateData.tagline = dto.tagline;
    if (dto.badgeLabel !== undefined) updateData.badgeLabel = dto.badgeLabel;
    if (dto.shortSummary !== undefined) updateData.shortSummary = dto.shortSummary;
    if (dto.description !== undefined) updateData.description = dto.description;
    if (dto.isRetribution !== undefined) updateData.isRetribution = dto.isRetribution;
    if (dto.isFeatured !== undefined) updateData.isFeatured = dto.isFeatured;
    if (dto.sortOrder !== undefined) updateData.sortOrder = dto.sortOrder;

    if (dto.address !== undefined) updateData.address = dto.address;
    if (dto.kalurahan !== undefined) updateData.kalurahan = dto.kalurahan;
    if (dto.kapanewon !== undefined) updateData.kapanewon = dto.kapanewon;
    if (dto.regency !== undefined) updateData.regency = dto.regency;
    if (dto.googleMapsUrl !== undefined) updateData.googleMapsUrl = dto.googleMapsUrl;
    if (dto.latitude !== undefined) updateData.latitude = dto.latitude;
    if (dto.longitude !== undefined) updateData.longitude = dto.longitude;

    if (dto.ticketDomesticIdr !== undefined)
      updateData.ticketDomesticIdr = dto.ticketDomesticIdr;
    if (dto.ticketForeignIdr !== undefined)
      updateData.ticketForeignIdr = dto.ticketForeignIdr;
    if (dto.ticketUnit !== undefined) updateData.ticketUnit = dto.ticketUnit;
    if (dto.ticketEffectiveAt !== undefined) {
      updateData.ticketEffectiveAt = dto.ticketEffectiveAt
        ? new Date(dto.ticketEffectiveAt)
        : null;
    }
    if (dto.ticketNotes !== undefined) updateData.ticketNotes = dto.ticketNotes;
    if (dto.parkingMotorIdr !== undefined)
      updateData.parkingMotorIdr = dto.parkingMotorIdr;
    if (dto.parkingCarIdr !== undefined)
      updateData.parkingCarIdr = dto.parkingCarIdr;

    if (dto.operatingDays !== undefined) updateData.operatingDays = dto.operatingDays;
    if (dto.openTime !== undefined) updateData.openTime = dto.openTime;
    if (dto.closeTime !== undefined) updateData.closeTime = dto.closeTime;
    if (dto.managerName !== undefined) updateData.managerName = dto.managerName;
    if (dto.contactPhone !== undefined) updateData.contactPhone = dto.contactPhone;
    if (dto.contactWhatsapp !== undefined)
      updateData.contactWhatsapp = dto.contactWhatsapp;
    if (dto.contactEmail !== undefined) updateData.contactEmail = dto.contactEmail;
    if (dto.instagramHandle !== undefined)
      updateData.instagramHandle = dto.instagramHandle;
    if (dto.instagramUrl !== undefined) updateData.instagramUrl = dto.instagramUrl;
    if (dto.websiteUrl !== undefined) updateData.websiteUrl = dto.websiteUrl;
    if (dto.externalReviewUrl !== undefined)
      updateData.externalReviewUrl = dto.externalReviewUrl;

    if (dto.accessDescription !== undefined)
      updateData.accessDescription = dto.accessDescription;
    if (dto.transportOptions !== undefined)
      updateData.transportOptions = dto.transportOptions;
    if (dto.roadCondition !== undefined) updateData.roadCondition = dto.roadCondition;
    if (dto.visitorTips !== undefined) updateData.visitorTips = dto.visitorTips;

    if (dto.coverAssetId !== undefined) updateData.coverAssetId = dto.coverAssetId;
    if (dto.coverCaption !== undefined) updateData.coverCaption = dto.coverCaption;
    if (dto.coverAltText !== undefined) updateData.coverAltText = dto.coverAltText;
    if (dto.metaTitle !== undefined) updateData.metaTitle = dto.metaTitle;
    if (dto.metaDescription !== undefined)
      updateData.metaDescription = dto.metaDescription;
    if (dto.metaKeywords !== undefined) updateData.metaKeywords = dto.metaKeywords;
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
    if (dto.needsUpdate !== undefined) updateData.needsUpdate = dto.needsUpdate;

    updateData.contentUpdatedAt = now;
    updateData.updatedById = actor.id;

    const updated = await this.prisma.$transaction(async (tx) => {
      await tx.destination.update({
        where: { id },
        data: updateData,
      });

      if (uniqueFacilityIds !== undefined) {
        await tx.destinationFacility.deleteMany({
          where: { destinationId: id },
        });
        if (uniqueFacilityIds.length > 0) {
          await tx.destinationFacility.createMany({
            data: uniqueFacilityIds.map((facilityId) => ({
              destinationId: id,
              facilityId,
            })),
          });
        }
      }

      if (dto.activities !== undefined) {
        const keepIds = dto.activities
          .filter((a): a is DestinationActivityDto & { id: string } => Boolean(a.id))
          .map((a) => a.id);

        await tx.destinationActivity.deleteMany({
          where: {
            destinationId: id,
            ...(keepIds.length > 0 ? { id: { notIn: keepIds } } : {}),
          },
        });

        for (let i = 0; i < dto.activities.length; i++) {
          const act = dto.activities[i];
          const sortOrder = act.sortOrder ?? i;
          if (act.id) {
            await tx.destinationActivity.update({
              where: { id: act.id },
              data: {
                title: act.title,
                description:
                  act.description !== undefined ? act.description : undefined,
                imageAssetId:
                  act.imageAssetId !== undefined ? act.imageAssetId : undefined,
                sortOrder,
              },
            });
          } else {
            await tx.destinationActivity.create({
              data: {
                destinationId: id,
                title: act.title,
                description: act.description ?? null,
                imageAssetId: act.imageAssetId ?? null,
                sortOrder,
              },
            });
          }
        }
      }

      const row = await tx.destination.findUniqueOrThrow({
        where: { id },
        include: ADMIN_DESTINATION_DETAIL_INCLUDE,
      });

      await this.auditService.log(
        {
          actorId: actor.id,
          actorEmail: actor.email,
          actorRole: actor.role,
          action: AuditAction.UPDATE,
          entityType: 'DESTINATION',
          entityId: row.id,
          summary: `Memperbarui destinasi "${row.name}" (${row.code})`,
          changes: {
            updatedFields: Object.keys(dto),
            before: {
              name: existing.name,
              code: existing.code,
              slug: existing.slug,
              publishStatus: existing.publishStatus,
              needsUpdate: existing.needsUpdate,
            },
            after: {
              name: row.name,
              code: row.code,
              slug: row.slug,
              publishStatus: row.publishStatus,
              needsUpdate: row.needsUpdate,
            },
          },
          ipAddress: reqMeta.ipAddress,
          userAgent: reqMeta.userAgent,
        },
        tx,
      );

      return row;
    });

    return toAdminDestinationDetail(updated);
  }

  async updateStatus(
    id: string,
    dto: UpdateDestinationStatusDto,
    actor: AuthenticatedAdmin,
    reqMeta: RequestAuditMeta,
  ) {
    const existing = await this.prisma.destination.findUnique({
      where: { id },
      select: {
        id: true,
        code: true,
        slug: true,
        name: true,
        publishStatus: true,
        needsUpdate: true,
        publishedAt: true,
      },
    });

    if (!existing) {
      throw new AppException(
        ErrorCode.NOT_FOUND,
        'Destinasi tidak ditemukan.',
        HttpStatus.NOT_FOUND,
      );
    }

    const now = new Date();
    const updated = await this.prisma.$transaction(async (tx) => {
      const row = await tx.destination.update({
        where: { id },
        data: {
          publishStatus: dto.publishStatus,
          ...(dto.needsUpdate !== undefined
            ? { needsUpdate: dto.needsUpdate }
            : {}),
          ...(dto.publishStatus === PublishStatus.PUBLISHED &&
          existing.publishedAt === null
            ? { publishedAt: now }
            : {}),
          contentUpdatedAt: now,
          updatedById: actor.id,
        },
        select: {
          id: true,
          code: true,
          slug: true,
          name: true,
          publishStatus: true,
          needsUpdate: true,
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
          entityType: 'DESTINATION',
          entityId: row.id,
          summary: `Mengubah status destinasi "${row.name}" menjadi ${row.publishStatus}`,
          changes: {
            before: {
              publishStatus: existing.publishStatus,
              needsUpdate: existing.needsUpdate,
            },
            after: {
              publishStatus: row.publishStatus,
              needsUpdate: row.needsUpdate,
            },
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
    const existing = await this.prisma.destination.findUnique({
      where: { id },
      select: {
        id: true,
        code: true,
        name: true,
        _count: {
          select: {
            galleryItems: true,
            visitStats: true,
            padStats: true,
            packageLinks: true,
            activities: true,
            facilities: true,
          },
        },
      },
    });

    if (!existing) {
      throw new AppException(
        ErrorCode.NOT_FOUND,
        'Destinasi tidak ditemukan.',
        HttpStatus.NOT_FOUND,
      );
    }

    return {
      destinationId: existing.id,
      code: existing.code,
      name: existing.name,
      galleryCount: existing._count.galleryItems,
      visitStatCount: existing._count.visitStats,
      padStatCount: existing._count.padStats,
      packageLinksCount: existing._count.packageLinks,
      activityCount: existing._count.activities,
      facilityLinksCount: existing._count.facilities,
    };
  }

  async remove(
    id: string,
    actor: AuthenticatedAdmin,
    reqMeta: RequestAuditMeta,
  ) {
    const existing = await this.prisma.destination.findUnique({
      where: { id },
      select: {
        id: true,
        code: true,
        slug: true,
        name: true,
        coverAssetId: true,
        activities: { select: { imageAssetId: true } },
        galleryItems: { select: { mediaAssetId: true } },
        _count: {
          select: {
            galleryItems: true,
            visitStats: true,
            padStats: true,
            packageLinks: true,
            activities: true,
            facilities: true,
          },
        },
      },
    });

    if (!existing) {
      throw new AppException(
        ErrorCode.NOT_FOUND,
        'Destinasi tidak ditemukan.',
        HttpStatus.NOT_FOUND,
      );
    }

    const candidateAssetIds = Array.from(
      new Set(
        [
          existing.coverAssetId,
          ...existing.activities.map((a) => a.imageAssetId),
          ...existing.galleryItems.map((g) => g.mediaAssetId),
        ].filter((assetId): assetId is string => Boolean(assetId)),
      ),
    );

    const deletedRelationsCount = {
      galleryCount: existing._count.galleryItems,
      visitStatCount: existing._count.visitStats,
      padStatCount: existing._count.padStats,
      packageLinksCount: existing._count.packageLinks,
      activityCount: existing._count.activities,
      facilityLinksCount: existing._count.facilities,
    };

    await this.prisma.$transaction(async (tx) => {
      await tx.destination.delete({ where: { id } });

      await this.auditService.log(
        {
          actorId: actor.id,
          actorEmail: actor.email,
          actorRole: actor.role,
          action: AuditAction.DELETE,
          entityType: 'DESTINATION',
          entityId: existing.id,
          summary: `Menghapus destinasi "${existing.name}" (${existing.code})`,
          changes: {
            before: {
              id: existing.id,
              code: existing.code,
              slug: existing.slug,
              name: existing.name,
              deletedRelationsCount,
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
      code: existing.code,
      slug: existing.slug,
      name: existing.name,
    };
  }

  // ===========================================================================
  // INTERNAL HELPERS
  // ===========================================================================

  private async resolveCreateCode(rawCode?: string): Promise<string> {
    if (rawCode) {
      const normalized = rawCode.toUpperCase();
      const exists = await this.prisma.destination.findUnique({
        where: { code: normalized },
        select: { id: true },
      });
      if (exists) {
        throw new AppException(
          ErrorCode.CONFLICT,
          'Kode destinasi sudah digunakan.',
          HttpStatus.CONFLICT,
          { code: ['Kode destinasi sudah digunakan.'] },
        );
      }
      return normalized;
    }

    const rows = await this.prisma.destination.findMany({
      where: { code: { startsWith: 'KP-DST-' } },
      select: { code: true },
    });

    let maxNum = 0;
    for (const row of rows) {
      const match = /^KP-DST-(\d+)$/i.exec(row.code);
      if (match) {
        const parsed = parseInt(match[1], 10);
        if (parsed > maxNum) maxNum = parsed;
      }
    }

    return `KP-DST-${String(maxNum + 1).padStart(3, '0')}`;
  }

  private async resolveCreateSlug(
    rawSlug: string | undefined,
    name: string,
  ): Promise<string> {
    if (rawSlug) {
      const normalized = slugify(rawSlug).slice(0, 160);
      const exists = await this.prisma.destination.findUnique({
        where: { slug: normalized },
        select: { id: true },
      });
      if (exists) {
        throw new AppException(
          ErrorCode.CONFLICT,
          'Slug destinasi sudah digunakan.',
          HttpStatus.CONFLICT,
          { slug: ['Slug destinasi sudah digunakan.'] },
        );
      }
      return normalized;
    }

    const generated = await generateUniqueSlug(
      name.slice(0, 150),
      async (candidate) =>
        Boolean(
          await this.prisma.destination.findUnique({
            where: { slug: candidate.slice(0, 160) },
            select: { id: true },
          }),
        ),
    );
    return generated.slice(0, 160);
  }

  private async validateFacilityIds(facilityIds?: string[]): Promise<void> {
    if (!facilityIds || facilityIds.length === 0) return;

    const found = await this.prisma.facility.findMany({
      where: { id: { in: facilityIds } },
      select: { id: true },
    });

    if (found.length !== facilityIds.length) {
      const foundSet = new Set(found.map((f) => f.id));
      const missing = facilityIds.filter((id) => !foundSet.has(id));
      throw new AppException(
        ErrorCode.BAD_REQUEST,
        'Sebagian ID fasilitas tidak ditemukan.',
        HttpStatus.BAD_REQUEST,
        {
          facilityIds: [`ID fasilitas tidak ditemukan: ${missing.join(', ')}`],
        },
      );
    }
  }

  private async validateMediaAssetIds(
    coverAssetId?: string | null,
    activities?: DestinationActivityDto[],
  ): Promise<void> {
    const assetIds = Array.from(
      new Set(
        [
          coverAssetId ?? null,
          ...(activities?.map((a) => a.imageAssetId ?? null) ?? []),
        ].filter((id): id is string => Boolean(id)),
      ),
    );

    if (assetIds.length === 0) return;

    const found = await this.prisma.mediaAsset.findMany({
      where: { id: { in: assetIds } },
      select: { id: true },
    });

    if (found.length !== assetIds.length) {
      const foundSet = new Set(found.map((a) => a.id));
      const missing = assetIds.filter((id) => !foundSet.has(id));
      const fieldErrors: Record<string, string[]> = {};
      if (coverAssetId && !foundSet.has(coverAssetId)) {
        fieldErrors.coverAssetId = ['Media cover tidak ditemukan.'];
      }
      const missingActivityMedia = missing.filter((id) => id !== coverAssetId);
      if (missingActivityMedia.length > 0) {
        fieldErrors.activities = [
          `Media aktivitas tidak ditemukan: ${missingActivityMedia.join(', ')}`,
        ];
      }
      throw new AppException(
        ErrorCode.BAD_REQUEST,
        'Sebagian aset media tidak ditemukan.',
        HttpStatus.BAD_REQUEST,
        fieldErrors,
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
        `Gagal membersihkan media asset yatim pasca hapus destinasi: ${(err as Error).message}`,
      );
    }
  }
}
