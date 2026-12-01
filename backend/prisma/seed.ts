import { AdminRole, PrismaClient, PublishStatus } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

async function seedSuperAdmin() {
  const email = (
    process.env.SEED_SUPERADMIN_EMAIL || 'superadmin@kulonprogokab.go.id'
  )
    .trim()
    .toLowerCase();
  const name = process.env.SEED_SUPERADMIN_NAME || 'Super Admin Dinpar';
  const rawPassword = process.env.SEED_SUPERADMIN_PASSWORD || 'ChangeMe123!';

  const passwordHash = await argon2.hash(rawPassword, {
    type: argon2.argon2id,
  });

  await prisma.adminUser.upsert({
    where: { email },
    update: {},
    create: {
      email,
      name,
      passwordHash,
      role: AdminRole.SUPER_ADMIN,
      isActive: true,
      mustChangePassword: false,
    },
  });
}

async function seedFacilities() {
  const facilities = [
    { slug: 'parking', name: 'Area Parkir', iconKey: 'parking', sortOrder: 1 },
    { slug: 'toilet', name: 'Toilet', iconKey: 'toilet', sortOrder: 2 },
    { slug: 'mushola', name: 'Mushola', iconKey: 'mushola', sortOrder: 3 },
    { slug: 'culinary', name: 'Warung Kuliner', iconKey: 'culinary', sortOrder: 4 },
    { slug: 'gazebo', name: 'Gazebo', iconKey: 'gazebo', sortOrder: 5 },
    { slug: 'rest-area', name: 'Area Istirahat', iconKey: 'rest-area', sortOrder: 6 },
    { slug: 'camping', name: 'Camping Area', iconKey: 'camping', sortOrder: 7 },
    { slug: 'pier', name: 'Dermaga Perahu', iconKey: 'pier', sortOrder: 8 },
    { slug: 'wifi', name: 'Wi-Fi Publik', iconKey: 'wifi', sortOrder: 9 },
    { slug: 'wheelchair', name: 'Akses Kursi Roda', iconKey: 'wheelchair', sortOrder: 10 },
  ];

  for (const item of facilities) {
    await prisma.facility.upsert({
      where: { slug: item.slug },
      update: {
        name: item.name,
        iconKey: item.iconKey,
        sortOrder: item.sortOrder,
      },
      create: item,
    });
  }
}

async function seedRetributionDestinations() {
  // Sesuai FR-H8 & NFR-8: data awal masuk sebagai DRAFT hingga diverifikasi Dinas Pariwisata.
  const destinations = [
    {
      code: 'KP-DST-001',
      slug: 'waduk-sermo-menoreh',
      name: 'Waduk Sermo Menoreh',
      category: 'Wisata Alam & Air',
      subCategory: 'Waduk & Danau',
      badgeLabel: 'Terpopuler',
      kapanewon: 'Kokap',
      kalurahan: 'Hargowilis',
      latitude: '-7.8264000',
      longitude: '110.1189000',
      sortOrder: 1,
    },
    {
      code: 'KP-DST-002',
      slug: 'pantai-glagah-indah',
      name: 'Pantai Glagah Indah',
      category: 'Wisata Bahari',
      subCategory: 'Pantai & Laguna',
      badgeLabel: 'Ikonik Tetrapod',
      kapanewon: 'Temon',
      kalurahan: 'Glagah',
      latitude: '-7.9125000',
      longitude: '110.0725000',
      sortOrder: 2,
    },
    {
      code: 'KP-DST-003',
      slug: 'ekowisata-sungai-mudal',
      name: 'Ekowisata Sungai Mudal',
      category: 'Mata Air & Curug',
      subCategory: 'Taman Sungai Alam',
      badgeLabel: 'Alami & Asri',
      kapanewon: 'Girimulyo',
      kalurahan: 'Jatimulyo',
      latitude: '-7.7629000',
      longitude: '110.1194000',
      sortOrder: 3,
    },
    {
      code: 'KP-DST-004',
      slug: 'kebun-teh-nglinggo',
      name: 'Kebun Teh Nglinggo',
      category: 'Agrowisata',
      subCategory: 'Perkebunan & Pegunungan',
      badgeLabel: 'Sejuk 900 MDPL',
      kapanewon: 'Samigaluh',
      kalurahan: 'Pagerharjo',
      latitude: '-7.6489000',
      longitude: '110.1408000',
      sortOrder: 4,
    },
    {
      code: 'KP-DST-005',
      slug: 'wisata-alam-kalibiru',
      name: 'Wisata Alam Kalibiru',
      category: 'Spot Foto & Hutan',
      subCategory: 'Perbukitan Menoreh',
      badgeLabel: 'Panorama Waduk',
      kapanewon: 'Kokap',
      kalurahan: 'Hargowilis',
      latitude: '-7.8065000',
      longitude: '110.1286000',
      sortOrder: 5,
    },
    {
      code: 'KP-DST-006',
      slug: 'air-terjun-kembang-soka',
      name: 'Air Terjun Kembang Soka',
      category: 'Ekowisata Curug',
      subCategory: 'Air Terjun Bertingkat',
      badgeLabel: 'Air Biru Jernih',
      kapanewon: 'Girimulyo',
      kalurahan: 'Jatimulyo',
      latitude: '-7.7662000',
      longitude: '110.1223000',
      sortOrder: 6,
    },
    {
      code: 'KP-DST-007',
      slug: 'puncak-suroloyo',
      name: 'Puncak Suroloyo',
      category: 'Puncak & Spiritual',
      subCategory: 'Pegunungan Menoreh',
      badgeLabel: 'View 4 Gunung',
      kapanewon: 'Samigaluh',
      kalurahan: 'Gerbosari',
      latitude: '-7.6458000',
      longitude: '110.1812000',
      sortOrder: 7,
    },
    {
      code: 'KP-DST-008',
      slug: 'pantai-trisik-dan-konservasi',
      name: 'Pantai Trisik & Konservasi',
      category: 'Pesisir & Konservasi',
      subCategory: 'Pantai & Konservasi Penyu',
      badgeLabel: 'Edukasi Satwa',
      kapanewon: 'Galur',
      kalurahan: 'Banaran',
      latitude: '-7.9675000',
      longitude: '110.1892000',
      sortOrder: 8,
    },
  ];

  for (const dest of destinations) {
    await prisma.destination.upsert({
      where: { code: dest.code },
      update: {},
      create: {
        ...dest,
        isRetribution: true,
        isFeatured: dest.sortOrder <= 3,
        publishStatus: PublishStatus.DRAFT,
      },
    });
  }
}

async function main() {
  await seedSuperAdmin();
  await seedFacilities();
  await seedRetributionDestinations();
  console.log('Seed Fase 0 selesai: Super Admin, 10 Facilities, 8 Destinations (DRAFT).');
}

main()
  .catch((err) => {
    console.error('Seed gagal:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
