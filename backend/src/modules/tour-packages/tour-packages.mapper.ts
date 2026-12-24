import { Prisma } from '@prisma/client';
import { buildWhatsappUrl } from '../destinations/destinations.mapper';

export const PUBLIC_TOUR_PACKAGE_CARD_SELECT = {
  id: true,
  slug: true,
  name: true,
  category: true,
  shortSummary: true,
  durationLabel: true,
  priceIdr: true,
  priceUnit: true,
  isFeatured: true,
  includedItems: true,
  contentUpdatedAt: true,
  coverAsset: {
    select: {
      displayUrl: true,
      thumbUrl: true,
    },
  },
} satisfies Prisma.TourPackageSelect;

export type PublicTourPackageCardRow = Prisma.TourPackageGetPayload<{
  select: typeof PUBLIC_TOUR_PACKAGE_CARD_SELECT;
}>;

export const PUBLIC_TOUR_PACKAGE_DETAIL_INCLUDE = {
  coverAsset: {
    select: {
      displayUrl: true,
      thumbUrl: true,
    },
  },
  itineraries: {
    orderBy: [{ sortOrder: 'asc' as const }, { timeLabel: 'asc' as const }],
    include: {
      imageAsset: {
        select: {
          displayUrl: true,
          thumbUrl: true,
        },
      },
    },
  },
  destinations: {
    where: { destination: { publishStatus: 'PUBLISHED' as const } },
    orderBy: { sortOrder: 'asc' as const },
    include: {
      destination: {
        select: {
          slug: true,
          name: true,
          category: true,
          kapanewon: true,
          coverAsset: {
            select: {
              thumbUrl: true,
            },
          },
        },
      },
    },
  },
  galleryItems: {
    where: { isPublic: true },
    orderBy: [
      { isPrimary: 'desc' as const },
      { sortOrder: 'asc' as const },
      { createdAt: 'desc' as const },
    ],
    include: {
      mediaAsset: {
        select: {
          displayUrl: true,
          thumbUrl: true,
        },
      },
    },
  },
} satisfies Prisma.TourPackageInclude;

export type PublicTourPackageDetailRow = Prisma.TourPackageGetPayload<{
  include: typeof PUBLIC_TOUR_PACKAGE_DETAIL_INCLUDE;
}>;

export const ADMIN_TOUR_PACKAGE_LIST_SELECT = {
  id: true,
  slug: true,
  name: true,
  category: true,
  durationLabel: true,
  priceIdr: true,
  priceUnit: true,
  isFeatured: true,
  publishStatus: true,
  publishedAt: true,
  contentUpdatedAt: true,
  coverAsset: {
    select: {
      id: true,
      displayUrl: true,
      thumbUrl: true,
    },
  },
  updatedBy: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
  _count: {
    select: {
      destinations: true,
      itineraries: true,
      galleryItems: true,
    },
  },
} satisfies Prisma.TourPackageSelect;

export type AdminTourPackageListRow = Prisma.TourPackageGetPayload<{
  select: typeof ADMIN_TOUR_PACKAGE_LIST_SELECT;
}>;

export const ADMIN_TOUR_PACKAGE_DETAIL_INCLUDE = {
  coverAsset: {
    select: {
      id: true,
      originalName: true,
      displayUrl: true,
      thumbUrl: true,
      width: true,
      height: true,
      sizeBytes: true,
    },
  },
  updatedBy: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
  destinations: {
    orderBy: { sortOrder: 'asc' as const },
    include: {
      destination: {
        select: {
          id: true,
          code: true,
          slug: true,
          name: true,
          category: true,
          kapanewon: true,
          publishStatus: true,
        },
      },
    },
  },
  itineraries: {
    orderBy: [{ sortOrder: 'asc' as const }, { timeLabel: 'asc' as const }],
    include: {
      imageAsset: {
        select: {
          id: true,
          displayUrl: true,
          thumbUrl: true,
        },
      },
    },
  },
  galleryItems: {
    orderBy: [
      { isPrimary: 'desc' as const },
      { sortOrder: 'asc' as const },
      { createdAt: 'desc' as const },
    ],
    include: {
      mediaAsset: {
        select: {
          id: true,
          displayUrl: true,
          thumbUrl: true,
        },
      },
    },
  },
} satisfies Prisma.TourPackageInclude;

export type AdminTourPackageDetailRow = Prisma.TourPackageGetPayload<{
  include: typeof ADMIN_TOUR_PACKAGE_DETAIL_INCLUDE;
}>;

export function toPublicTourPackageCard(row: PublicTourPackageCardRow) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    shortSummary: row.shortSummary,
    durationLabel: row.durationLabel,
    priceIdr: row.priceIdr,
    priceUnit: row.priceUnit,
    isFeatured: row.isFeatured,
    highlights: row.includedItems.slice(0, 4),
    coverImage: row.coverAsset
      ? {
          displayUrl: row.coverAsset.displayUrl,
          thumbUrl: row.coverAsset.thumbUrl,
          altText: row.name,
        }
      : null,
    contentUpdatedAt: row.contentUpdatedAt,
  };
}

export function toPublicTourPackageDetail(row: PublicTourPackageDetailRow) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    shortSummary: row.shortSummary,
    description: row.description,
    durationLabel: row.durationLabel,
    startPoint: row.startPoint,
    mainRouteSummary: row.mainRouteSummary,
    minParticipants: row.minParticipants,
    isFeatured: row.isFeatured,
    coverImage: row.coverAsset
      ? {
          displayUrl: row.coverAsset.displayUrl,
          thumbUrl: row.coverAsset.thumbUrl,
          altText: row.name,
        }
      : null,
    pricing: {
      priceIdr: row.priceIdr,
      priceUnit: row.priceUnit,
      minOrder: row.minOrder,
      notes: row.priceNotes,
    },
    includedItems: row.includedItems,
    excludedItems: row.excludedItems,
    itineraries: row.itineraries.map((item) => ({
      id: item.id,
      timeLabel: item.timeLabel,
      activityTitle: item.activityTitle,
      description: item.description,
      imageUrl: item.imageAsset?.displayUrl ?? null,
    })),
    destinations: row.destinations.map((rel) => ({
      slug: rel.destination.slug,
      name: rel.destination.name,
      category: rel.destination.category,
      kapanewon: rel.destination.kapanewon,
      coverThumbUrl: rel.destination.coverAsset?.thumbUrl ?? null,
    })),
    logistics: {
      meetingPoint: row.meetingPoint,
      organizerName: row.organizerName,
      contactWhatsapp: row.contactWhatsapp,
      whatsappUrl: buildWhatsappUrl(row.contactWhatsapp),
      termsAndConditions: row.termsAndConditions,
      weatherNotes: row.weatherNotes,
      cancellationPolicy: row.cancellationPolicy,
    },
    gallery: row.galleryItems.map((item) => ({
      id: item.id,
      title: item.title,
      displayUrl: item.mediaAsset.displayUrl,
      thumbUrl: item.mediaAsset.thumbUrl,
      caption: item.caption,
      altText: item.altText ?? item.title,
      photoCredit: item.photoCredit,
    })),
    infoSource: row.infoSource,
    contentUpdatedAt: row.contentUpdatedAt,
  };
}

export function toAdminTourPackageListItem(row: AdminTourPackageListRow) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    durationLabel: row.durationLabel,
    priceIdr: row.priceIdr,
    priceUnit: row.priceUnit,
    isFeatured: row.isFeatured,
    publishStatus: row.publishStatus,
    publishedAt: row.publishedAt,
    contentUpdatedAt: row.contentUpdatedAt,
    coverImage: row.coverAsset
      ? {
          id: row.coverAsset.id,
          displayUrl: row.coverAsset.displayUrl,
          thumbUrl: row.coverAsset.thumbUrl,
          altText: row.name,
        }
      : null,
    updatedBy: row.updatedBy,
    counts: {
      destinations: row._count.destinations,
      itineraries: row._count.itineraries,
      galleryItems: row._count.galleryItems,
    },
  };
}

export function toAdminTourPackageDetail(row: AdminTourPackageDetailRow) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    shortSummary: row.shortSummary,
    description: row.description,
    durationLabel: row.durationLabel,
    startPoint: row.startPoint,
    mainRouteSummary: row.mainRouteSummary,
    minParticipants: row.minParticipants,
    priceIdr: row.priceIdr,
    priceUnit: row.priceUnit,
    minOrder: row.minOrder,
    priceNotes: row.priceNotes,
    includedItems: row.includedItems,
    excludedItems: row.excludedItems,
    meetingPoint: row.meetingPoint,
    contactWhatsapp: row.contactWhatsapp,
    organizerName: row.organizerName,
    termsAndConditions: row.termsAndConditions,
    weatherNotes: row.weatherNotes,
    cancellationPolicy: row.cancellationPolicy,
    coverAssetId: row.coverAssetId,
    coverAsset: row.coverAsset,
    infoSource: row.infoSource,
    isFeatured: row.isFeatured,
    publishStatus: row.publishStatus,
    publishedAt: row.publishedAt,
    contentUpdatedAt: row.contentUpdatedAt,
    updatedBy: row.updatedBy,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    destinationIds: row.destinations.map((rel) => rel.destination.id),
    destinations: row.destinations.map((rel) => ({
      ...rel.destination,
      sortOrder: rel.sortOrder,
    })),
    itineraries: row.itineraries.map((item) => ({
      id: item.id,
      timeLabel: item.timeLabel,
      activityTitle: item.activityTitle,
      description: item.description,
      imageAssetId: item.imageAssetId,
      imageAsset: item.imageAsset,
      sortOrder: item.sortOrder,
    })),
    galleryItems: row.galleryItems.map((item) => ({
      id: item.id,
      title: item.title,
      category: item.category,
      locationLabel: item.locationLabel,
      caption: item.caption,
      altText: item.altText,
      photoCredit: item.photoCredit,
      isPrimary: item.isPrimary,
      isPublic: item.isPublic,
      sortOrder: item.sortOrder,
      mediaAsset: item.mediaAsset,
    })),
  };
}
