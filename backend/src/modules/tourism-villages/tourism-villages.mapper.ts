import { Prisma } from '@prisma/client';
import {
  buildDirectionsUrl,
  buildWhatsappUrl,
  decimalToNumber,
} from '../destinations/destinations.mapper';

export const PUBLIC_TOURISM_VILLAGE_CARD_SELECT = {
  id: true,
  slug: true,
  name: true,
  tagline: true,
  classification: true,
  kapanewon: true,
  kalurahan: true,
  attractions: true,
  contentUpdatedAt: true,
  coverAsset: {
    select: {
      displayUrl: true,
      thumbUrl: true,
    },
  },
} satisfies Prisma.TourismVillageSelect;

export type PublicTourismVillageCardRow = Prisma.TourismVillageGetPayload<{
  select: typeof PUBLIC_TOURISM_VILLAGE_CARD_SELECT;
}>;

export const PUBLIC_TOURISM_VILLAGE_DETAIL_INCLUDE = {
  coverAsset: {
    select: {
      displayUrl: true,
      thumbUrl: true,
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
} satisfies Prisma.TourismVillageInclude;

export type PublicTourismVillageDetailRow = Prisma.TourismVillageGetPayload<{
  include: typeof PUBLIC_TOURISM_VILLAGE_DETAIL_INCLUDE;
}>;

export const ADMIN_TOURISM_VILLAGE_LIST_SELECT = {
  id: true,
  slug: true,
  name: true,
  tagline: true,
  classification: true,
  kapanewon: true,
  kalurahan: true,
  managerName: true,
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
      galleryItems: true,
    },
  },
} satisfies Prisma.TourismVillageSelect;

export type AdminTourismVillageListRow = Prisma.TourismVillageGetPayload<{
  select: typeof ADMIN_TOURISM_VILLAGE_LIST_SELECT;
}>;

export const ADMIN_TOURISM_VILLAGE_DETAIL_INCLUDE = {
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
} satisfies Prisma.TourismVillageInclude;

export type AdminTourismVillageDetailRow = Prisma.TourismVillageGetPayload<{
  include: typeof ADMIN_TOURISM_VILLAGE_DETAIL_INCLUDE;
}>;

export function toPublicTourismVillageCard(row: PublicTourismVillageCardRow) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    tagline: row.tagline,
    classification: row.classification,
    kapanewon: row.kapanewon,
    kalurahan: row.kalurahan,
    attractionsPreview: row.attractions.slice(0, 3),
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

export function toPublicTourismVillageDetail(
  row: PublicTourismVillageDetailRow,
) {
  const latitude = decimalToNumber(row.latitude);
  const longitude = decimalToNumber(row.longitude);

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    tagline: row.tagline,
    classification: row.classification,
    description: row.description,
    coverImage: row.coverAsset
      ? {
          displayUrl: row.coverAsset.displayUrl,
          thumbUrl: row.coverAsset.thumbUrl,
          altText: row.name,
        }
      : null,
    attractions: row.attractions,
    localProducts: row.localProducts,
    location: {
      address: row.address,
      kalurahan: row.kalurahan,
      kapanewon: row.kapanewon,
      latitude,
      longitude,
      directionsUrl: buildDirectionsUrl(latitude, longitude, null),
    },
    contact: {
      managerName: row.managerName,
      whatsapp: row.contactWhatsapp,
      whatsappUrl: buildWhatsappUrl(row.contactWhatsapp),
      instagramUrl: row.instagramUrl,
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

export function toAdminTourismVillageListItem(row: AdminTourismVillageListRow) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    tagline: row.tagline,
    classification: row.classification,
    kapanewon: row.kapanewon,
    kalurahan: row.kalurahan,
    managerName: row.managerName,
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
      galleryItems: row._count.galleryItems,
    },
  };
}

export function toAdminTourismVillageDetail(row: AdminTourismVillageDetailRow) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    tagline: row.tagline,
    classification: row.classification,
    kapanewon: row.kapanewon,
    kalurahan: row.kalurahan,
    address: row.address,
    latitude: decimalToNumber(row.latitude),
    longitude: decimalToNumber(row.longitude),
    description: row.description,
    attractions: row.attractions,
    localProducts: row.localProducts,
    managerName: row.managerName,
    contactWhatsapp: row.contactWhatsapp,
    instagramUrl: row.instagramUrl,
    coverAssetId: row.coverAssetId,
    coverAsset: row.coverAsset,
    infoSource: row.infoSource,
    publishStatus: row.publishStatus,
    publishedAt: row.publishedAt,
    contentUpdatedAt: row.contentUpdatedAt,
    updatedBy: row.updatedBy,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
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
