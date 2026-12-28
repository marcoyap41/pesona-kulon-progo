import { MonthlyVisitStat, Prisma } from '@prisma/client';

const INDONESIAN_MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
] as const;

export const PUBLIC_DESTINATION_CARD_SELECT = {
  id: true,
  slug: true,
  name: true,
  category: true,
  subCategory: true,
  badgeLabel: true,
  kapanewon: true,
  shortSummary: true,
  ticketDomesticIdr: true,
  coverAltText: true,
  contentUpdatedAt: true,
  coverAsset: {
    select: {
      displayUrl: true,
      thumbUrl: true,
    },
  },
} satisfies Prisma.DestinationSelect;

export type PublicDestinationCardRow = Prisma.DestinationGetPayload<{
  select: typeof PUBLIC_DESTINATION_CARD_SELECT;
}>;

export const PUBLIC_DESTINATION_DETAIL_INCLUDE = {
  coverAsset: {
    select: {
      id: true,
      displayUrl: true,
      thumbUrl: true,
    },
  },
  activities: {
    orderBy: [{ sortOrder: 'asc' as const }, { createdAt: 'asc' as const }],
    include: {
      imageAsset: {
        select: {
          displayUrl: true,
          thumbUrl: true,
        },
      },
    },
  },
  facilities: {
    orderBy: { facility: { sortOrder: 'asc' as const } },
    include: {
      facility: {
        select: {
          slug: true,
          name: true,
          iconKey: true,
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
  packageLinks: {
    where: { tourPackage: { publishStatus: 'PUBLISHED' as const } },
    orderBy: { sortOrder: 'asc' as const },
    include: {
      tourPackage: {
        select: {
          slug: true,
          name: true,
          durationLabel: true,
          priceIdr: true,
          priceUnit: true,
          coverAsset: {
            select: {
              thumbUrl: true,
            },
          },
        },
      },
    },
  },
} satisfies Prisma.DestinationInclude;

export type PublicDestinationDetailRow = Prisma.DestinationGetPayload<{
  include: typeof PUBLIC_DESTINATION_DETAIL_INCLUDE;
}>;

export const ADMIN_DESTINATION_LIST_SELECT = {
  id: true,
  code: true,
  slug: true,
  name: true,
  category: true,
  subCategory: true,
  kapanewon: true,
  isRetribution: true,
  isFeatured: true,
  sortOrder: true,
  ticketDomesticIdr: true,
  publishStatus: true,
  needsUpdate: true,
  publishedAt: true,
  contentUpdatedAt: true,
  coverAltText: true,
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
      facilities: true,
      activities: true,
      galleryItems: true,
    },
  },
} satisfies Prisma.DestinationSelect;

export type AdminDestinationListRow = Prisma.DestinationGetPayload<{
  select: typeof ADMIN_DESTINATION_LIST_SELECT;
}>;

export const ADMIN_DESTINATION_DETAIL_INCLUDE = {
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
  facilities: {
    orderBy: { facility: { sortOrder: 'asc' as const } },
    include: {
      facility: {
        select: {
          id: true,
          slug: true,
          name: true,
          iconKey: true,
          sortOrder: true,
        },
      },
    },
  },
  activities: {
    orderBy: [{ sortOrder: 'asc' as const }, { createdAt: 'asc' as const }],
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
} satisfies Prisma.DestinationInclude;

export type AdminDestinationDetailRow = Prisma.DestinationGetPayload<{
  include: typeof ADMIN_DESTINATION_DETAIL_INCLUDE;
}>;

export function formatIndonesianPeriod(year: number, month: number): string {
  const monthName = INDONESIAN_MONTHS[month - 1] ?? `Bulan ${month}`;
  return `${monthName} ${year}`;
}

export function decimalToNumber(value: Prisma.Decimal | null): number | null {
  return value === null ? null : value.toNumber();
}

export function formatDateOnly(value: Date | null): string | null {
  return value ? value.toISOString().slice(0, 10) : null;
}

export function buildDirectionsUrl(
  latitude: number | null,
  longitude: number | null,
  googleMapsUrl: string | null,
): string | null {
  if (latitude !== null && longitude !== null) {
    return `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
  }
  return googleMapsUrl ?? null;
}

export function buildWhatsappUrl(rawWhatsapp: string | null): string | null {
  if (!rawWhatsapp) return null;
  const digitsOnly = rawWhatsapp.replace(/\D/g, '');
  if (!digitsOnly) return null;

  let normalized = digitsOnly;
  if (normalized.startsWith('0')) {
    normalized = `62${normalized.slice(1)}`;
  }
  return `https://wa.me/${normalized}`;
}

export function toPublicDestinationCard(row: PublicDestinationCardRow) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    subCategory: row.subCategory,
    badgeLabel: row.badgeLabel,
    kapanewon: row.kapanewon,
    shortSummary: row.shortSummary,
    ticketDomesticIdr: row.ticketDomesticIdr,
    coverImage: row.coverAsset
      ? {
          displayUrl: row.coverAsset.displayUrl,
          thumbUrl: row.coverAsset.thumbUrl,
          altText: row.coverAltText ?? row.name,
        }
      : null,
    contentUpdatedAt: row.contentUpdatedAt,
  };
}

export function toPublicDestinationDetail(
  row: PublicDestinationDetailRow,
  latestVisitStat: MonthlyVisitStat | null,
) {
  const latitude = decimalToNumber(row.latitude);
  const longitude = decimalToNumber(row.longitude);
  const directionsUrl = buildDirectionsUrl(
    latitude,
    longitude,
    row.googleMapsUrl,
  );
  const whatsappUrl = buildWhatsappUrl(row.contactWhatsapp);

  const metaTitle = row.metaTitle ?? `${row.name} - Pesona Kulon Progo`;
  const metaDescription =
    row.metaDescription ??
    row.shortSummary ??
    (row.description ? row.description.slice(0, 160) : null);

  const structuredData: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'TouristAttraction',
    name: row.name,
  };
  if (metaDescription) {
    structuredData.description = metaDescription;
  }
  if (latitude !== null && longitude !== null) {
    structuredData.geo = {
      '@type': 'GeoCoordinates',
      latitude,
      longitude,
    };
  }

  return {
    id: row.id,
    code: row.code,
    slug: row.slug,
    name: row.name,
    category: row.category,
    subCategory: row.subCategory,
    tagline: row.tagline,
    shortSummary: row.shortSummary,
    description: row.description,
    coverImage: row.coverAsset
      ? {
          displayUrl: row.coverAsset.displayUrl,
          thumbUrl: row.coverAsset.thumbUrl,
          caption: row.coverCaption,
          altText: row.coverAltText ?? row.name,
        }
      : null,
    ticket: {
      domesticIdr: row.ticketDomesticIdr,
      foreignIdr: row.ticketForeignIdr,
      unit: row.ticketUnit,
      effectiveAt: formatDateOnly(row.ticketEffectiveAt),
      parkingMotorIdr: row.parkingMotorIdr,
      parkingCarIdr: row.parkingCarIdr,
      notes: row.ticketNotes,
    },
    schedule: {
      operatingDays: row.operatingDays,
      openTime: row.openTime,
      closeTime: row.closeTime,
    },
    activities: row.activities.map((act) => ({
      id: act.id,
      title: act.title,
      description: act.description,
      imageUrl: act.imageAsset?.displayUrl ?? null,
    })),
    facilities: row.facilities.map((rel) => ({
      slug: rel.facility.slug,
      name: rel.facility.name,
      iconKey: rel.facility.iconKey,
    })),
    location: {
      address: row.address,
      kalurahan: row.kalurahan,
      kapanewon: row.kapanewon,
      regency: row.regency,
      latitude,
      longitude,
      googleMapsUrl: row.googleMapsUrl,
      directionsUrl,
    },
    access: {
      description: row.accessDescription,
      transportOptions: row.transportOptions,
      roadCondition: row.roadCondition,
      visitorTips: row.visitorTips,
    },
    contact: {
      managerName: row.managerName,
      phone: row.contactPhone,
      whatsapp: row.contactWhatsapp,
      whatsappUrl,
      email: row.contactEmail,
      instagramHandle: row.instagramHandle,
      instagramUrl: row.instagramUrl,
      websiteUrl: row.websiteUrl,
    },
    externalLinks: {
      reviewUrl: row.externalReviewUrl,
      instagramUrl: row.instagramUrl,
    },
    latestVisitSummary: latestVisitStat
      ? {
          hasData: true,
          year: latestVisitStat.year,
          month: latestVisitStat.month,
          wisnusCount: latestVisitStat.wisnusCount,
          wismanCount: latestVisitStat.wismanCount,
          totalCount: latestVisitStat.totalCount,
          metadata: {
            periodLabel: formatIndonesianPeriod(
              latestVisitStat.year,
              latestVisitStat.month,
            ),
            source: latestVisitStat.dataSource,
            unit: 'Kunjungan wisatawan',
            definition:
              latestVisitStat.definition ??
              'Rekap jumlah kunjungan wisatawan periode bulanan',
            updatedAt: latestVisitStat.updatedAt.toISOString(),
            disclaimer:
              'Data rekap periode bulanan, bukan kondisi real-time.',
          },
        }
      : {
          hasData: false,
          metadata: null,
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
    relatedPackages: row.packageLinks.map((link) => ({
      slug: link.tourPackage.slug,
      name: link.tourPackage.name,
      durationLabel: link.tourPackage.durationLabel,
      priceIdr: link.tourPackage.priceIdr,
      priceUnit: link.tourPackage.priceUnit,
      coverThumbUrl: link.tourPackage.coverAsset?.thumbUrl ?? null,
    })),
    seo: {
      metaTitle,
      metaDescription,
      metaKeywords: row.metaKeywords,
      structuredData,
    },
    infoSource: row.infoSource,
    contentUpdatedAt: row.contentUpdatedAt,
  };
}

export function toAdminDestinationListItem(row: AdminDestinationListRow) {
  return {
    id: row.id,
    code: row.code,
    slug: row.slug,
    name: row.name,
    category: row.category,
    subCategory: row.subCategory,
    kapanewon: row.kapanewon,
    isRetribution: row.isRetribution,
    isFeatured: row.isFeatured,
    sortOrder: row.sortOrder,
    ticketDomesticIdr: row.ticketDomesticIdr,
    publishStatus: row.publishStatus,
    needsUpdate: row.needsUpdate,
    publishedAt: row.publishedAt,
    contentUpdatedAt: row.contentUpdatedAt,
    coverImage: row.coverAsset
      ? {
          id: row.coverAsset.id,
          displayUrl: row.coverAsset.displayUrl,
          thumbUrl: row.coverAsset.thumbUrl,
          altText: row.coverAltText ?? row.name,
        }
      : null,
    updatedBy: row.updatedBy,
    counts: {
      facilities: row._count.facilities,
      activities: row._count.activities,
      galleryItems: row._count.galleryItems,
    },
  };
}

export function toAdminDestinationDetail(row: AdminDestinationDetailRow) {
  return {
    id: row.id,
    code: row.code,
    slug: row.slug,
    name: row.name,
    category: row.category,
    subCategory: row.subCategory,
    tagline: row.tagline,
    badgeLabel: row.badgeLabel,
    shortSummary: row.shortSummary,
    description: row.description,
    isRetribution: row.isRetribution,
    isFeatured: row.isFeatured,
    sortOrder: row.sortOrder,
    address: row.address,
    kalurahan: row.kalurahan,
    kapanewon: row.kapanewon,
    regency: row.regency,
    googleMapsUrl: row.googleMapsUrl,
    latitude: decimalToNumber(row.latitude),
    longitude: decimalToNumber(row.longitude),
    ticketDomesticIdr: row.ticketDomesticIdr,
    ticketForeignIdr: row.ticketForeignIdr,
    ticketUnit: row.ticketUnit,
    ticketEffectiveAt: formatDateOnly(row.ticketEffectiveAt),
    ticketNotes: row.ticketNotes,
    parkingMotorIdr: row.parkingMotorIdr,
    parkingCarIdr: row.parkingCarIdr,
    operatingDays: row.operatingDays,
    openTime: row.openTime,
    closeTime: row.closeTime,
    managerName: row.managerName,
    contactPhone: row.contactPhone,
    contactWhatsapp: row.contactWhatsapp,
    contactEmail: row.contactEmail,
    instagramHandle: row.instagramHandle,
    instagramUrl: row.instagramUrl,
    websiteUrl: row.websiteUrl,
    externalReviewUrl: row.externalReviewUrl,
    accessDescription: row.accessDescription,
    transportOptions: row.transportOptions,
    roadCondition: row.roadCondition,
    visitorTips: row.visitorTips,
    coverAssetId: row.coverAssetId,
    coverAsset: row.coverAsset,
    coverCaption: row.coverCaption,
    coverAltText: row.coverAltText,
    metaTitle: row.metaTitle,
    metaDescription: row.metaDescription,
    metaKeywords: row.metaKeywords,
    infoSource: row.infoSource,
    publishStatus: row.publishStatus,
    needsUpdate: row.needsUpdate,
    publishedAt: row.publishedAt,
    contentUpdatedAt: row.contentUpdatedAt,
    updatedBy: row.updatedBy,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    facilityIds: row.facilities.map((rel) => rel.facility.id),
    facilities: row.facilities.map((rel) => rel.facility),
    activities: row.activities.map((act) => ({
      id: act.id,
      title: act.title,
      description: act.description,
      imageAssetId: act.imageAssetId,
      imageAsset: act.imageAsset,
      sortOrder: act.sortOrder,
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
