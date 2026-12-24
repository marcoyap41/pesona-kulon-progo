import { Injectable } from '@nestjs/common';
import { Prisma, PublishStatus, StatPublicationStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import {
  buildDirectionsUrl,
  decimalToNumber,
  PUBLIC_DESTINATION_CARD_SELECT,
  toPublicDestinationCard,
} from '../destinations/destinations.mapper';
import {
  PUBLIC_TOUR_PACKAGE_CARD_SELECT,
  toPublicTourPackageCard,
} from '../tour-packages/tour-packages.mapper';
import {
  PUBLIC_TOURISM_VILLAGE_CARD_SELECT,
  toPublicTourismVillageCard,
} from '../tourism-villages/tourism-villages.mapper';
import { PublicSearchQueryDto } from './dto/public-search-query.dto';

const MONTH_FULL_ID = [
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

const MONTH_SHORT_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
] as const;

const STAT_DISCLAIMER = 'Data rekap periode bulanan, bukan kondisi real-time.';

function formatOperatingHoursSummary(
  operatingDays: string | null,
  openTime: string | null,
  closeTime: string | null,
): string | null {
  const timeRange =
    openTime && closeTime
      ? `${openTime} - ${closeTime}`
      : (openTime ?? closeTime ?? null);

  if (operatingDays && timeRange) {
    return `${operatingDays}, ${timeRange}`;
  }
  return operatingDays ?? timeRange ?? null;
}

function formatPeriodRangeLabel(months: number[], year: number): string {
  if (months.length === 0) return `Tahun ${year}`;
  const sorted = Array.from(new Set(months)).sort((a, b) => a - b);
  const first = MONTH_FULL_ID[sorted[0] - 1] ?? `Bulan ${sorted[0]}`;
  if (sorted.length === 1) {
    return `${first} ${year}`;
  }
  const last =
    MONTH_FULL_ID[sorted[sorted.length - 1] - 1] ??
    `Bulan ${sorted[sorted.length - 1]}`;
  return `${first} - ${last} ${year}`;
}

@Injectable()
export class PublicService {
  constructor(private readonly prisma: PrismaService) {}

  // ===========================================================================
  // LANDING PAGE AGGREGATOR (/api/v1/public/home)
  // ===========================================================================

  async getHome() {
    const [
      retributionDestinationsCount,
      activeVillagesCount,
      featuredDestinationRows,
      spotlightRows,
      featuredPackageRows,
      tourismSummary,
    ] = await Promise.all([
      this.prisma.destination.count({
        where: {
          publishStatus: PublishStatus.PUBLISHED,
          isRetribution: true,
        },
      }),
      this.prisma.tourismVillage.count({
        where: {
          publishStatus: PublishStatus.PUBLISHED,
        },
      }),
      this.prisma.destination.findMany({
        where: {
          publishStatus: PublishStatus.PUBLISHED,
          isRetribution: true,
        },
        select: PUBLIC_DESTINATION_CARD_SELECT,
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
        take: 8,
      }),
      this.prisma.destination.findMany({
        where: {
          publishStatus: PublishStatus.PUBLISHED,
          isFeatured: true,
        },
        select: {
          slug: true,
          name: true,
          tagline: true,
          description: true,
          kapanewon: true,
          operatingDays: true,
          openTime: true,
          closeTime: true,
          latitude: true,
          longitude: true,
          googleMapsUrl: true,
          coverAltText: true,
          coverAsset: {
            select: {
              displayUrl: true,
              thumbUrl: true,
            },
          },
        },
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
        take: 6,
      }),
      this.prisma.tourPackage.findMany({
        where: {
          publishStatus: PublishStatus.PUBLISHED,
        },
        select: PUBLIC_TOUR_PACKAGE_CARD_SELECT,
        orderBy: [
          { isFeatured: 'desc' },
          { publishedAt: 'desc' },
          { createdAt: 'desc' },
        ],
        take: 3,
      }),
      this.buildTourismSummary(),
    ]);

    const spotlights = spotlightRows.map((row) => {
      const latitude = decimalToNumber(row.latitude);
      const longitude = decimalToNumber(row.longitude);

      return {
        slug: row.slug,
        name: row.name,
        tagline: row.tagline,
        description: row.description,
        kapanewon: row.kapanewon,
        operatingHoursSummary: formatOperatingHoursSummary(
          row.operatingDays,
          row.openTime,
          row.closeTime,
        ),
        googleMapsDirectionsUrl: buildDirectionsUrl(
          latitude,
          longitude,
          row.googleMapsUrl,
        ),
        coverImage: row.coverAsset
          ? {
              displayUrl: row.coverAsset.displayUrl,
              thumbUrl: row.coverAsset.thumbUrl,
              altText: row.coverAltText ?? row.name,
            }
          : null,
      };
    });

    return {
      heroCounters: {
        retributionDestinationsCount,
        activeVillagesCount,
      },
      featuredDestinations: featuredDestinationRows.map(toPublicDestinationCard),
      spotlights,
      tourismSummary,
      featuredPackages: featuredPackageRows.map(toPublicTourPackageCard),
    };
  }

  private async buildTourismSummary() {
    const [visitMaxAgg, padMaxAgg] = await Promise.all([
      this.prisma.monthlyVisitStat.aggregate({
        where: { publicationStatus: StatPublicationStatus.PUBLIC },
        _max: { year: true },
      }),
      this.prisma.monthlyPadStat.aggregate({
        where: { publicationStatus: StatPublicationStatus.PUBLIC },
        _max: { year: true },
      }),
    ]);

    const activeYear = visitMaxAgg._max.year ?? padMaxAgg._max.year ?? null;

    if (activeYear === null) {
      return {
        hasData: false,
        year: null,
        totalVisits: null,
        wisnusCount: null,
        wisnusSharePercent: null,
        wismanCount: null,
        yoyGrowthPercent: null,
        totalPadRupiah: null,
        padTargetPercent: null,
        monthlySeries: [],
        metadata: null,
      };
    }

    const [visitRows, padRows, annualTarget, prevVisitRows] = await Promise.all(
      [
        this.prisma.monthlyVisitStat.findMany({
          where: {
            year: activeYear,
            publicationStatus: StatPublicationStatus.PUBLIC,
          },
          select: {
            month: true,
            wisnusCount: true,
            wismanCount: true,
            totalCount: true,
            isPeakSeason: true,
            dataSource: true,
            updatedAt: true,
          },
        }),
        this.prisma.monthlyPadStat.findMany({
          where: {
            year: activeYear,
            publicationStatus: StatPublicationStatus.PUBLIC,
          },
          select: {
            month: true,
            amountRupiah: true,
            dataSource: true,
            updatedAt: true,
          },
        }),
        this.prisma.annualPadTarget.findUnique({
          where: { year: activeYear },
        }),
        this.prisma.monthlyVisitStat.findMany({
          where: {
            year: activeYear - 1,
            publicationStatus: StatPublicationStatus.PUBLIC,
          },
          select: {
            month: true,
            totalCount: true,
          },
        }),
      ],
    );

    const hasVisitData = visitRows.length > 0;
    const hasPadData = padRows.length > 0;

    const visitByMonth = new Map<
      number,
      { wisnus: number; wisman: number; total: number; isPeakSeason: boolean }
    >();

    let totalVisitsSum = 0;
    let wisnusSum = 0;
    let wismanSum = 0;

    for (const row of visitRows) {
      totalVisitsSum += row.totalCount;
      wisnusSum += row.wisnusCount;
      wismanSum += row.wismanCount;

      const current = visitByMonth.get(row.month) ?? {
        wisnus: 0,
        wisman: 0,
        total: 0,
        isPeakSeason: false,
      };
      current.wisnus += row.wisnusCount;
      current.wisman += row.wismanCount;
      current.total += row.totalCount;
      current.isPeakSeason = current.isPeakSeason || row.isPeakSeason;
      visitByMonth.set(row.month, current);
    }

    const totalVisits = hasVisitData ? totalVisitsSum : null;
    const wisnusCount = hasVisitData ? wisnusSum : null;
    const wismanCount = hasVisitData ? wismanSum : null;
    const wisnusSharePercent =
      hasVisitData && totalVisitsSum > 0
        ? Number(((wisnusSum / totalVisitsSum) * 100).toFixed(1))
        : null;

    let yoyGrowthPercent: number | null = null;
    if (hasVisitData) {
      const matchedMonths = new Set(visitByMonth.keys());
      let prevMatchedTotal = 0;
      let hasPrevMatched = false;
      for (const prev of prevVisitRows) {
        if (matchedMonths.has(prev.month)) {
          prevMatchedTotal += prev.totalCount;
          hasPrevMatched = true;
        }
      }
      if (hasPrevMatched && prevMatchedTotal > 0) {
        yoyGrowthPercent = Number(
          (((totalVisitsSum - prevMatchedTotal) / prevMatchedTotal) * 100).toFixed(
            1,
          ),
        );
      }
    }

    let totalPadBigInt = 0n;
    for (const row of padRows) {
      totalPadBigInt += row.amountRupiah;
    }

    const totalPadRupiah = hasPadData ? totalPadBigInt.toString() : null;
    let padTargetPercent: number | null = null;
    if (
      hasPadData &&
      annualTarget &&
      annualTarget.targetAmountRupiah > 0n
    ) {
      const basisPoints = Number(
        (totalPadBigInt * 10000n) / annualTarget.targetAmountRupiah,
      );
      padTargetPercent = Number((basisPoints / 100).toFixed(1));
    }

    const monthlySeries = Array.from({ length: 12 }, (_, idx) => {
      const month = idx + 1;
      const entry = visitByMonth.get(month);
      return {
        month,
        label: MONTH_SHORT_ID[idx],
        hasData: Boolean(entry),
        wisnus: entry ? entry.wisnus : null,
        wisman: entry ? entry.wisman : null,
        total: entry ? entry.total : null,
        isPeakSeason: entry ? entry.isPeakSeason : false,
      };
    });

    const sourceSet = new Set<string>();
    let latestUpdatedAt: Date | null = null;

    for (const row of visitRows) {
      if (row.dataSource.trim()) sourceSet.add(row.dataSource.trim());
      if (!latestUpdatedAt || row.updatedAt > latestUpdatedAt) {
        latestUpdatedAt = row.updatedAt;
      }
    }
    for (const row of padRows) {
      if (row.dataSource.trim()) sourceSet.add(row.dataSource.trim());
      if (!latestUpdatedAt || row.updatedAt > latestUpdatedAt) {
        latestUpdatedAt = row.updatedAt;
      }
    }

    const activeMonths = hasVisitData
      ? Array.from(visitByMonth.keys())
      : padRows.map((p) => p.month);

    return {
      hasData: true,
      year: activeYear,
      totalVisits,
      wisnusCount,
      wisnusSharePercent,
      wismanCount,
      yoyGrowthPercent,
      totalPadRupiah,
      padTargetPercent,
      monthlySeries,
      metadata: {
        periodLabel: formatPeriodRangeLabel(activeMonths, activeYear),
        source:
          sourceSet.size > 0
            ? Array.from(sourceSet).join(', ')
            : 'Dinas Pariwisata Kabupaten Kulon Progo',
        unit: 'Kunjungan wisatawan & Rupiah (PAD)',
        definition:
          'Rekap bulanan kunjungan wisatawan dan realisasi PAD objek wisata teretribusi',
        updatedAt: latestUpdatedAt
          ? latestUpdatedAt.toISOString()
          : new Date().toISOString(),
        disclaimer: STAT_DISCLAIMER,
      },
    };
  }

  // ===========================================================================
  // UNIFIED PUBLIC SEARCH (/api/v1/public/search)
  // ===========================================================================

  async search(query: PublicSearchQueryDto) {
    const q = query.q;
    const type = query.type;
    const limit = query.limit ?? (type === 'all' ? 5 : 12);

    const searchDestinations = type === 'all' || type === 'destinations';
    const searchPackages = type === 'all' || type === 'packages';
    const searchVillages = type === 'all' || type === 'villages';

    const destWhere: Prisma.DestinationWhereInput = {
      publishStatus: PublishStatus.PUBLISHED,
      OR: [
        { name: { contains: q, mode: 'insensitive' } },
        { shortSummary: { contains: q, mode: 'insensitive' } },
        { kapanewon: { contains: q, mode: 'insensitive' } },
        { category: { contains: q, mode: 'insensitive' } },
      ],
    };

    const pkgWhere: Prisma.TourPackageWhereInput = {
      publishStatus: PublishStatus.PUBLISHED,
      OR: [
        { name: { contains: q, mode: 'insensitive' } },
        { shortSummary: { contains: q, mode: 'insensitive' } },
        { category: { contains: q, mode: 'insensitive' } },
        { mainRouteSummary: { contains: q, mode: 'insensitive' } },
      ],
    };

    const villageWhere: Prisma.TourismVillageWhereInput = {
      publishStatus: PublishStatus.PUBLISHED,
      OR: [
        { name: { contains: q, mode: 'insensitive' } },
        { tagline: { contains: q, mode: 'insensitive' } },
        { kapanewon: { contains: q, mode: 'insensitive' } },
        { kalurahan: { contains: q, mode: 'insensitive' } },
        { managerName: { contains: q, mode: 'insensitive' } },
      ],
    };

    const [
      destRows,
      destCount,
      pkgRows,
      pkgCount,
      villageRows,
      villageCount,
    ] = await Promise.all([
      searchDestinations
        ? this.prisma.destination.findMany({
            where: destWhere,
            select: PUBLIC_DESTINATION_CARD_SELECT,
            orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
            take: limit,
          })
        : Promise.resolve([]),
      searchDestinations
        ? this.prisma.destination.count({ where: destWhere })
        : Promise.resolve(0),
      searchPackages
        ? this.prisma.tourPackage.findMany({
            where: pkgWhere,
            select: PUBLIC_TOUR_PACKAGE_CARD_SELECT,
            orderBy: [{ isFeatured: 'desc' }, { name: 'asc' }],
            take: limit,
          })
        : Promise.resolve([]),
      searchPackages
        ? this.prisma.tourPackage.count({ where: pkgWhere })
        : Promise.resolve(0),
      searchVillages
        ? this.prisma.tourismVillage.findMany({
            where: villageWhere,
            select: PUBLIC_TOURISM_VILLAGE_CARD_SELECT,
            orderBy: [{ classification: 'desc' }, { name: 'asc' }],
            take: limit,
          })
        : Promise.resolve([]),
      searchVillages
        ? this.prisma.tourismVillage.count({ where: villageWhere })
        : Promise.resolve(0),
    ]);

    return {
      query: q,
      type,
      totalMatches: destCount + pkgCount + villageCount,
      destinations: destRows.map(toPublicDestinationCard),
      tourPackages: pkgRows.map(toPublicTourPackageCard),
      tourismVillages: villageRows.map(toPublicTourismVillageCard),
    };
  }

  // ===========================================================================
  // SEO SITEMAP (/api/v1/public/seo/sitemap)
  // ===========================================================================

  async getSitemap() {
    const [destinations, tourPackages, tourismVillages] = await Promise.all([
      this.prisma.destination.findMany({
        where: { publishStatus: PublishStatus.PUBLISHED },
        select: { slug: true, contentUpdatedAt: true, updatedAt: true },
      }),
      this.prisma.tourPackage.findMany({
        where: { publishStatus: PublishStatus.PUBLISHED },
        select: { slug: true, contentUpdatedAt: true, updatedAt: true },
      }),
      this.prisma.tourismVillage.findMany({
        where: { publishStatus: PublishStatus.PUBLISHED },
        select: { slug: true, contentUpdatedAt: true, updatedAt: true },
      }),
    ]);

    const entries = [
      ...destinations.map((item) => ({
        type: 'destination' as const,
        slug: item.slug,
        path: `/destinasi/${item.slug}`,
        updatedAt: item.contentUpdatedAt ?? item.updatedAt,
      })),
      ...tourPackages.map((item) => ({
        type: 'tour_package' as const,
        slug: item.slug,
        path: `/paket-wisata/${item.slug}`,
        updatedAt: item.contentUpdatedAt ?? item.updatedAt,
      })),
      ...tourismVillages.map((item) => ({
        type: 'tourism_village' as const,
        slug: item.slug,
        path: `/desa-wisata/${item.slug}`,
        updatedAt: item.contentUpdatedAt ?? item.updatedAt,
      })),
    ];

    entries.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());

    return entries;
  }
}
