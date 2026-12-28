import { HttpStatus, Injectable, Logger } from '@nestjs/common';
import { AuditAction, Prisma, PublishStatus } from '@prisma/client';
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
import { CreateTourPackageDto } from './dto/create-tour-package.dto';
import { QueryAdminTourPackagesDto } from './dto/query-admin-tour-packages.dto';
import { QueryPublicTourPackagesDto } from './dto/query-public-tour-packages.dto';
import { TourPackageItineraryDto } from './dto/tour-package-itinerary.dto';
import { UpdateTourPackageStatusDto } from './dto/update-tour-package-status.dto';
import { UpdateTourPackageDto } from './dto/update-tour-package.dto';
import {
  ADMIN_TOUR_PACKAGE_DETAIL_INCLUDE,
  ADMIN_TOUR_PACKAGE_LIST_SELECT,
  PUBLIC_TOUR_PACKAGE_CARD_SELECT,
  PUBLIC_TOUR_PACKAGE_DETAIL_INCLUDE,
  toAdminTourPackageDetail,
  toAdminTourPackageListItem,
  toPublicTourPackageCard,
  toPublicTourPackageDetail,
} from './tour-packages.mapper';

export interface RequestAuditMeta {
  ipAddress?: string | null;
  userAgent?: string | null;
}

@Injectable()
export class TourPackagesService {
  private readonly logger = new Logger(TourPackagesService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
    private readonly storageService: StorageService,
  ) {}

  // ===========================================================================
  // PUBLIC QUERIES
  // ===========================================================================

  async findPublicList(query: QueryPublicTourPackagesDto) {
    const { page, limit, skip, take } = getPaginationParams(
      query.page,
      query.limit,
    );

    const where: Prisma.TourPackageWhereInput = {
      publishStatus: PublishStatus.PUBLISHED,
      ...(query.category
        ? { category: { equals: query.category, mode: 'insensitive' } }
        : {}),
      ...(query.isFeatured !== undefined
        ? { isFeatured: query.isFeatured }
        : {}),
      ...(query.q
        ? {
            OR: [
              { name: { contains: query.q, mode: 'insensitive' } },
              { shortSummary: { contains: query.q, mode: 'insensitive' } },
              { category: { contains: query.q, mode: 'insensitive' } },
              { mainRouteSummary: { contains: query.q, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const orderBy: Prisma.TourPackageOrderByWithRelationInput[] =
      query.sort === 'name_asc'
        ? [{ name: 'asc' }]
        : query.sort === 'newest'
          ? [{ publishedAt: 'desc' }, { createdAt: 'desc' }]
          : query.sort === 'price_asc'
            ? [{ priceIdr: { sort: 'asc', nulls: 'last' } }, { name: 'asc' }]
            : [
                { isFeatured: 'desc' },
                { publishedAt: 'desc' },
                { createdAt: 'desc' },
              ];

    const [rows, totalItems] = await Promise.all([
      this.prisma.tourPackage.findMany({
        where,
        select: PUBLIC_TOUR_PACKAGE_CARD_SELECT,
        orderBy,
        skip,
        take,
      }),
      this.prisma.tourPackage.count({ where }),
    ]);

    return {
      data: rows.map(toPublicTourPackageCard),
      meta: buildPaginationMeta(totalItems, page, limit),
    };
  }

  async findPublicBySlug(slug: string) {
    const row = await this.prisma.tourPackage.findFirst({
      where: {
        slug,
        publishStatus: PublishStatus.PUBLISHED,
      },
      include: PUBLIC_TOUR_PACKAGE_DETAIL_INCLUDE,
    });

    if (!row) {
      throw new AppException(
        ErrorCode.NOT_FOUND,
        'Paket wisata tidak ditemukan.',
        HttpStatus.NOT_FOUND,
      );
    }

    return toPublicTourPackageDetail(row);
  }

  // ===========================================================================
  // ADMIN QUERIES & MUTATIONS
  // ===========================================================================

  async findAdminList(query: QueryAdminTourPackagesDto) {
    const { page, limit, skip, take } = getPaginationParams(
      query.page,
      query.limit,
    );

    const where: Prisma.TourPackageWhereInput = {
      ...(query.category
        ? { category: { equals: query.category, mode: 'insensitive' } }
        : {}),
      ...(query.publishStatus ? { publishStatus: query.publishStatus } : {}),
      ...(query.isFeatured !== undefined
        ? { isFeatured: query.isFeatured }
        : {}),
      ...(query.q
        ? {
            OR: [
              { name: { contains: query.q, mode: 'insensitive' } },
              { slug: { contains: query.q, mode: 'insensitive' } },
              { category: { contains: query.q, mode: 'insensitive' } },
              { organizerName: { contains: query.q, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const orderBy: Prisma.TourPackageOrderByWithRelationInput[] =
      query.sort === 'name_asc'
        ? [{ name: 'asc' }]
        : query.sort === 'price_asc'
          ? [{ priceIdr: { sort: 'asc', nulls: 'last' } }, { name: 'asc' }]
          : [{ contentUpdatedAt: 'desc' }, { updatedAt: 'desc' }];

    const [
      rows,
      totalItems,
      totalAll,
      publishedCount,
      draftCount,
      featuredCount,
    ] = await Promise.all([
      this.prisma.tourPackage.findMany({
        where,
        select: ADMIN_TOUR_PACKAGE_LIST_SELECT,
        orderBy,
        skip,
        take,
      }),
      this.prisma.tourPackage.count({ where }),
      this.prisma.tourPackage.count(),
      this.prisma.tourPackage.count({
        where: { publishStatus: PublishStatus.PUBLISHED },
      }),
      this.prisma.tourPackage.count({
        where: { publishStatus: PublishStatus.DRAFT },
      }),
      this.prisma.tourPackage.count({
        where: { isFeatured: true },
      }),
    ]);

    return {
      data: rows.map(toAdminTourPackageListItem),
      meta: {
        ...buildPaginationMeta(totalItems, page, limit),
        summary: {
          total: totalAll,
          published: publishedCount,
          draft: draftCount,
          featured: featuredCount,
        },
      },
    };
  }

  async findAdminById(id: string) {
    const row = await this.prisma.tourPackage.findUnique({
      where: { id },
      include: ADMIN_TOUR_PACKAGE_DETAIL_INCLUDE,
    });

    if (!row) {
      throw new AppException(
        ErrorCode.NOT_FOUND,
        'Paket wisata tidak ditemukan.',
        HttpStatus.NOT_FOUND,
      );
    }

    return toAdminTourPackageDetail(row);
  }

  async create(
    dto: CreateTourPackageDto,
    actor: AuthenticatedAdmin,
    reqMeta: RequestAuditMeta,
  ) {
    const slug = await this.resolveCreateSlug(dto.slug, dto.name);
    const orderedDestinationIds =
      dto.destinationIds !== undefined
        ? this.dedupePreserveOrder(dto.destinationIds)
        : undefined;

    await this.validateDestinationIds(orderedDestinationIds);
    await this.validateMediaAssetIds(dto.coverAssetId, dto.itineraries);

    const publishStatus = dto.publishStatus ?? PublishStatus.DRAFT;
    const now = new Date();

    const created = await this.prisma.$transaction(async (tx) => {
      const row = await tx.tourPackage.create({
        data: {
          slug,
          name: dto.name,
          category: dto.category,
          shortSummary: dto.shortSummary ?? null,
          description: dto.description ?? null,
          durationLabel: dto.durationLabel ?? null,
          startPoint: dto.startPoint ?? null,
          mainRouteSummary: dto.mainRouteSummary ?? null,
          minParticipants: dto.minParticipants ?? null,
          priceIdr: dto.priceIdr ?? null,
          priceUnit: dto.priceUnit !== undefined ? dto.priceUnit : '/ pax',
          minOrder: dto.minOrder ?? null,
          priceNotes: dto.priceNotes ?? null,
          includedItems: dto.includedItems ?? [],
          excludedItems: dto.excludedItems ?? [],
          meetingPoint: dto.meetingPoint ?? null,
          contactWhatsapp: dto.contactWhatsapp ?? null,
          organizerName: dto.organizerName ?? null,
          termsAndConditions: dto.termsAndConditions ?? null,
          weatherNotes: dto.weatherNotes ?? null,
          cancellationPolicy: dto.cancellationPolicy ?? null,
          coverAssetId: dto.coverAssetId ?? null,
          infoSource: dto.infoSource ?? null,
          isFeatured: dto.isFeatured ?? false,
          publishStatus,
          publishedAt: publishStatus === PublishStatus.PUBLISHED ? now : null,
          contentUpdatedAt: now,
          updatedById: actor.id,
          ...(orderedDestinationIds && orderedDestinationIds.length > 0
            ? {
                destinations: {
                  create: orderedDestinationIds.map((destinationId, index) => ({
                    destinationId,
                    sortOrder: index,
                  })),
                },
              }
            : {}),
          ...(dto.itineraries && dto.itineraries.length > 0
            ? {
                itineraries: {
                  create: dto.itineraries.map((item, index) => ({
                    timeLabel: item.timeLabel ?? null,
                    activityTitle: item.activityTitle,
                    description: item.description ?? null,
                    imageAssetId: item.imageAssetId ?? null,
                    sortOrder: item.sortOrder ?? index,
                  })),
                },
              }
            : {}),
        },
        include: ADMIN_TOUR_PACKAGE_DETAIL_INCLUDE,
      });

      await this.auditService.log(
        {
          actorId: actor.id,
          actorEmail: actor.email,
          actorRole: actor.role,
          action: AuditAction.CREATE,
          entityType: 'TOUR_PACKAGE',
          entityId: row.id,
          summary: `Menambahkan paket wisata "${row.name}" (${row.slug})`,
          changes: {
            after: {
              id: row.id,
              slug: row.slug,
              name: row.name,
              category: row.category,
              publishStatus: row.publishStatus,
              isFeatured: row.isFeatured,
            },
          },
          ipAddress: reqMeta.ipAddress,
          userAgent: reqMeta.userAgent,
        },
        tx,
      );

      return row;
    });

    return toAdminTourPackageDetail(created);
  }

  async update(
    id: string,
    dto: UpdateTourPackageDto,
    actor: AuthenticatedAdmin,
    reqMeta: RequestAuditMeta,
  ) {
    const existing = await this.prisma.tourPackage.findUnique({
      where: { id },
      include: {
        itineraries: { select: { id: true } },
      },
    });

    if (!existing) {
      throw new AppException(
        ErrorCode.NOT_FOUND,
        'Paket wisata tidak ditemukan.',
        HttpStatus.NOT_FOUND,
      );
    }

    const updateData: Prisma.TourPackageUncheckedUpdateInput = {};

    if (dto.slug !== undefined) {
      const normalizedSlug = slugify(dto.slug).slice(0, 160);
      if (normalizedSlug !== existing.slug) {
        const conflict = await this.prisma.tourPackage.findUnique({
          where: { slug: normalizedSlug },
          select: { id: true },
        });
        if (conflict && conflict.id !== existing.id) {
          throw new AppException(
            ErrorCode.CONFLICT,
            'Slug paket wisata sudah digunakan.',
            HttpStatus.CONFLICT,
            { slug: ['Slug paket wisata sudah digunakan.'] },
          );
        }
      }
      updateData.slug = normalizedSlug;
    }

    const orderedDestinationIds =
      dto.destinationIds !== undefined
        ? this.dedupePreserveOrder(dto.destinationIds)
        : undefined;

    await this.validateDestinationIds(orderedDestinationIds);
    await this.validateMediaAssetIds(dto.coverAssetId, dto.itineraries);

    if (dto.itineraries !== undefined) {
      const existingItineraryIds = new Set(
        existing.itineraries.map((item) => item.id),
      );
      const invalidIds = dto.itineraries
        .filter((item) => item.id !== undefined && !existingItineraryIds.has(item.id))
        .map((item) => item.id as string);
      if (invalidIds.length > 0) {
        throw new AppException(
          ErrorCode.BAD_REQUEST,
          'Terdapat ID itinerary yang tidak dimiliki paket wisata ini.',
          HttpStatus.BAD_REQUEST,
          {
            itineraries: [
              `ID itinerary tidak valid untuk paket ini: ${invalidIds.join(', ')}`,
            ],
          },
        );
      }
    }

    if (dto.name !== undefined) updateData.name = dto.name;
    if (dto.category !== undefined) updateData.category = dto.category;
    if (dto.shortSummary !== undefined) updateData.shortSummary = dto.shortSummary;
    if (dto.description !== undefined) updateData.description = dto.description;
    if (dto.durationLabel !== undefined) updateData.durationLabel = dto.durationLabel;
    if (dto.startPoint !== undefined) updateData.startPoint = dto.startPoint;
    if (dto.mainRouteSummary !== undefined)
      updateData.mainRouteSummary = dto.mainRouteSummary;
    if (dto.minParticipants !== undefined)
      updateData.minParticipants = dto.minParticipants;

    if (dto.priceIdr !== undefined) updateData.priceIdr = dto.priceIdr;
    if (dto.priceUnit !== undefined) updateData.priceUnit = dto.priceUnit;
    if (dto.minOrder !== undefined) updateData.minOrder = dto.minOrder;
    if (dto.priceNotes !== undefined) updateData.priceNotes = dto.priceNotes;
    if (dto.includedItems !== undefined) updateData.includedItems = dto.includedItems;
    if (dto.excludedItems !== undefined) updateData.excludedItems = dto.excludedItems;

    if (dto.meetingPoint !== undefined) updateData.meetingPoint = dto.meetingPoint;
    if (dto.contactWhatsapp !== undefined)
      updateData.contactWhatsapp = dto.contactWhatsapp;
    if (dto.organizerName !== undefined) updateData.organizerName = dto.organizerName;
    if (dto.termsAndConditions !== undefined)
      updateData.termsAndConditions = dto.termsAndConditions;
    if (dto.weatherNotes !== undefined) updateData.weatherNotes = dto.weatherNotes;
    if (dto.cancellationPolicy !== undefined)
      updateData.cancellationPolicy = dto.cancellationPolicy;

    if (dto.coverAssetId !== undefined) updateData.coverAssetId = dto.coverAssetId;
    if (dto.infoSource !== undefined) updateData.infoSource = dto.infoSource;
    if (dto.isFeatured !== undefined) updateData.isFeatured = dto.isFeatured;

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
      await tx.tourPackage.update({
        where: { id },
        data: updateData,
      });

      if (orderedDestinationIds !== undefined) {
        await tx.tourPackageDestination.deleteMany({
          where: { tourPackageId: id },
        });
        if (orderedDestinationIds.length > 0) {
          await tx.tourPackageDestination.createMany({
            data: orderedDestinationIds.map((destinationId, index) => ({
              tourPackageId: id,
              destinationId,
              sortOrder: index,
            })),
          });
        }
      }

      if (dto.itineraries !== undefined) {
        const keepIds = dto.itineraries
          .filter(
            (item): item is TourPackageItineraryDto & { id: string } =>
              Boolean(item.id),
          )
          .map((item) => item.id);

        await tx.tourPackageItinerary.deleteMany({
          where: {
            tourPackageId: id,
            ...(keepIds.length > 0 ? { id: { notIn: keepIds } } : {}),
          },
        });

        for (let i = 0; i < dto.itineraries.length; i++) {
          const item = dto.itineraries[i];
          const sortOrder = item.sortOrder ?? i;
          if (item.id) {
            await tx.tourPackageItinerary.update({
              where: { id: item.id },
              data: {
                timeLabel:
                  item.timeLabel !== undefined ? item.timeLabel : undefined,
                activityTitle: item.activityTitle,
                description:
                  item.description !== undefined ? item.description : undefined,
                imageAssetId:
                  item.imageAssetId !== undefined
                    ? item.imageAssetId
                    : undefined,
                sortOrder,
              },
            });
          } else {
            await tx.tourPackageItinerary.create({
              data: {
                tourPackageId: id,
                timeLabel: item.timeLabel ?? null,
                activityTitle: item.activityTitle,
                description: item.description ?? null,
                imageAssetId: item.imageAssetId ?? null,
                sortOrder,
              },
            });
          }
        }
      }

      const row = await tx.tourPackage.findUniqueOrThrow({
        where: { id },
        include: ADMIN_TOUR_PACKAGE_DETAIL_INCLUDE,
      });

      await this.auditService.log(
        {
          actorId: actor.id,
          actorEmail: actor.email,
          actorRole: actor.role,
          action: AuditAction.UPDATE,
          entityType: 'TOUR_PACKAGE',
          entityId: row.id,
          summary: `Memperbarui paket wisata "${row.name}" (${row.slug})`,
          changes: {
            updatedFields: Object.keys(dto),
            before: {
              name: existing.name,
              slug: existing.slug,
              publishStatus: existing.publishStatus,
              isFeatured: existing.isFeatured,
            },
            after: {
              name: row.name,
              slug: row.slug,
              publishStatus: row.publishStatus,
              isFeatured: row.isFeatured,
            },
          },
          ipAddress: reqMeta.ipAddress,
          userAgent: reqMeta.userAgent,
        },
        tx,
      );

      return row;
    });

    return toAdminTourPackageDetail(updated);
  }

  async updateStatus(
    id: string,
    dto: UpdateTourPackageStatusDto,
    actor: AuthenticatedAdmin,
    reqMeta: RequestAuditMeta,
  ) {
    const existing = await this.prisma.tourPackage.findUnique({
      where: { id },
      select: {
        id: true,
        slug: true,
        name: true,
        publishStatus: true,
        isFeatured: true,
        publishedAt: true,
      },
    });

    if (!existing) {
      throw new AppException(
        ErrorCode.NOT_FOUND,
        'Paket wisata tidak ditemukan.',
        HttpStatus.NOT_FOUND,
      );
    }

    const now = new Date();
    const updated = await this.prisma.$transaction(async (tx) => {
      const row = await tx.tourPackage.update({
        where: { id },
        data: {
          publishStatus: dto.publishStatus,
          ...(dto.isFeatured !== undefined
            ? { isFeatured: dto.isFeatured }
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
          slug: true,
          name: true,
          publishStatus: true,
          isFeatured: true,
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
          entityType: 'TOUR_PACKAGE',
          entityId: row.id,
          summary: `Mengubah status paket wisata "${row.name}" menjadi ${row.publishStatus}`,
          changes: {
            before: {
              publishStatus: existing.publishStatus,
              isFeatured: existing.isFeatured,
            },
            after: {
              publishStatus: row.publishStatus,
              isFeatured: row.isFeatured,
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
    const existing = await this.prisma.tourPackage.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        _count: {
          select: {
            galleryItems: true,
            itineraries: true,
            destinations: true,
          },
        },
      },
    });

    if (!existing) {
      throw new AppException(
        ErrorCode.NOT_FOUND,
        'Paket wisata tidak ditemukan.',
        HttpStatus.NOT_FOUND,
      );
    }

    return {
      tourPackageId: existing.id,
      name: existing.name,
      galleryCount: existing._count.galleryItems,
      itineraryCount: existing._count.itineraries,
      destinationLinksCount: existing._count.destinations,
    };
  }

  async remove(
    id: string,
    actor: AuthenticatedAdmin,
    reqMeta: RequestAuditMeta,
  ) {
    const existing = await this.prisma.tourPackage.findUnique({
      where: { id },
      select: {
        id: true,
        slug: true,
        name: true,
        coverAssetId: true,
        itineraries: { select: { imageAssetId: true } },
        galleryItems: { select: { mediaAssetId: true } },
        _count: {
          select: {
            galleryItems: true,
            itineraries: true,
            destinations: true,
          },
        },
      },
    });

    if (!existing) {
      throw new AppException(
        ErrorCode.NOT_FOUND,
        'Paket wisata tidak ditemukan.',
        HttpStatus.NOT_FOUND,
      );
    }

    const candidateAssetIds = Array.from(
      new Set(
        [
          existing.coverAssetId,
          ...existing.itineraries.map((i) => i.imageAssetId),
          ...existing.galleryItems.map((g) => g.mediaAssetId),
        ].filter((assetId): assetId is string => Boolean(assetId)),
      ),
    );

    const deletedRelationsCount = {
      galleryCount: existing._count.galleryItems,
      itineraryCount: existing._count.itineraries,
      destinationLinksCount: existing._count.destinations,
    };

    await this.prisma.$transaction(async (tx) => {
      await tx.tourPackage.delete({ where: { id } });

      await this.auditService.log(
        {
          actorId: actor.id,
          actorEmail: actor.email,
          actorRole: actor.role,
          action: AuditAction.DELETE,
          entityType: 'TOUR_PACKAGE',
          entityId: existing.id,
          summary: `Menghapus paket wisata "${existing.name}" (${existing.slug})`,
          changes: {
            before: {
              id: existing.id,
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
      slug: existing.slug,
      name: existing.name,
    };
  }

  // ===========================================================================
  // INTERNAL HELPERS
  // ===========================================================================

  private dedupePreserveOrder(ids: string[]): string[] {
    const seen = new Set<string>();
    const result: string[] = [];
    for (const id of ids) {
      if (!seen.has(id)) {
        seen.add(id);
        result.push(id);
      }
    }
    return result;
  }

  private async resolveCreateSlug(
    rawSlug: string | undefined,
    name: string,
  ): Promise<string> {
    if (rawSlug) {
      const normalized = slugify(rawSlug).slice(0, 160);
      const exists = await this.prisma.tourPackage.findUnique({
        where: { slug: normalized },
        select: { id: true },
      });
      if (exists) {
        throw new AppException(
          ErrorCode.CONFLICT,
          'Slug paket wisata sudah digunakan.',
          HttpStatus.CONFLICT,
          { slug: ['Slug paket wisata sudah digunakan.'] },
        );
      }
      return normalized;
    }

    const generated = await generateUniqueSlug(
      name.slice(0, 150),
      async (candidate) =>
        Boolean(
          await this.prisma.tourPackage.findUnique({
            where: { slug: candidate.slice(0, 160) },
            select: { id: true },
          }),
        ),
    );
    return generated.slice(0, 160);
  }

  private async validateDestinationIds(destinationIds?: string[]): Promise<void> {
    if (!destinationIds || destinationIds.length === 0) return;

    const found = await this.prisma.destination.findMany({
      where: { id: { in: destinationIds } },
      select: { id: true },
    });

    if (found.length !== destinationIds.length) {
      const foundSet = new Set(found.map((d) => d.id));
      const missing = destinationIds.filter((id) => !foundSet.has(id));
      throw new AppException(
        ErrorCode.BAD_REQUEST,
        'Sebagian ID destinasi tidak ditemukan.',
        HttpStatus.BAD_REQUEST,
        {
          destinationIds: [
            `ID destinasi tidak ditemukan: ${missing.join(', ')}`,
          ],
        },
      );
    }
  }

  private async validateMediaAssetIds(
    coverAssetId?: string | null,
    itineraries?: TourPackageItineraryDto[],
  ): Promise<void> {
    const assetIds = Array.from(
      new Set(
        [
          coverAssetId ?? null,
          ...(itineraries?.map((i) => i.imageAssetId ?? null) ?? []),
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
      const missingItineraryMedia = missing.filter((id) => id !== coverAssetId);
      if (missingItineraryMedia.length > 0) {
        fieldErrors.itineraries = [
          `Media itinerary tidak ditemukan: ${missingItineraryMedia.join(', ')}`,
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
        `Gagal membersihkan media asset yatim pasca hapus paket wisata: ${(err as Error).message}`,
      );
    }
  }
}
