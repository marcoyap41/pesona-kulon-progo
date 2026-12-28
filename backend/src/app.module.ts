import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { JwtAuthGuard, RolesGuard } from './common';
import appConfig from './config/app.config';
import authConfig from './config/auth.config';
import mailConfig from './config/mail.config';
import storageConfig from './config/storage.config';
import { HealthController } from './health.controller';
import { AuditModule } from './modules/audit/audit.module';
import { MailModule } from './modules/mail/mail.module';
import { StorageModule } from './modules/storage/storage.module';
import { PrismaModule } from './prisma/prisma.module';

// --- TRACK A MODULES (Import di sini saat fitur Track A siap) ---
// --- END TRACK A MODULES ---

// --- TRACK B MODULES (Import di sini saat fitur Track B siap) ---
import { DestinationsModule } from './modules/destinations/destinations.module';
import { FacilitiesModule } from './modules/facilities/facilities.module';
import { PublicModule } from './modules/public/public.module';
import { TourPackagesModule } from './modules/tour-packages/tour-packages.module';
import { TourismVillagesModule } from './modules/tourism-villages/tourism-villages.module';
// --- END TRACK B MODULES ---

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, authConfig, mailConfig, storageConfig],
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60_000,
        limit: 120,
      },
    ]),
    JwtModule.registerAsync({
      global: true,
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('auth.jwtAccessSecret'),
      }),
    }),
    PrismaModule,
    MailModule,
    StorageModule,
    AuditModule,
    // --- TRACK A MODULE IMPORTS ---
    // --- TRACK B MODULE IMPORTS ---
    FacilitiesModule,
    DestinationsModule,
    TourPackagesModule,
    TourismVillagesModule,
    PublicModule,
  ],
  controllers: [HealthController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule {}
