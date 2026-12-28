import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminRole } from '@prisma/client';
import { Request } from 'express';
import { AuthenticatedAdmin, CurrentUser, Roles } from '../../common';
import { CreateFacilityDto } from './dto/create-facility.dto';
import { QueryFacilitiesDto } from './dto/query-facilities.dto';
import { UpdateFacilityDto } from './dto/update-facility.dto';
import { FacilitiesService, RequestAuditMeta } from './facilities.service';

@ApiTags('Admin - Facilities')
@ApiBearerAuth()
@Roles(AdminRole.ADMIN, AdminRole.SUPER_ADMIN)
@Controller('admin/facilities')
export class FacilitiesController {
  constructor(private readonly facilitiesService: FacilitiesService) {}

  private extractAuditMeta(req: Request): RequestAuditMeta {
    const forwarded = req.headers['x-forwarded-for'];
    const ipAddress =
      typeof forwarded === 'string'
        ? forwarded.split(',')[0]?.trim() || req.ip || null
        : Array.isArray(forwarded)
          ? forwarded[0]?.trim() || req.ip || null
          : req.ip || null;

    const userAgentHeader = req.headers['user-agent'];
    const userAgent =
      typeof userAgentHeader === 'string' ? userAgentHeader : null;

    return { ipAddress, userAgent };
  }

  @Get()
  @ApiOperation({ summary: 'Daftar seluruh master fasilitas destinasi' })
  findAll(@Query() query: QueryFacilitiesDto) {
    return this.facilitiesService.findAll(query);
  }

  @Post()
  @ApiOperation({ summary: 'Tambah master fasilitas baru' })
  async create(
    @Body() dto: CreateFacilityDto,
    @CurrentUser() actor: AuthenticatedAdmin,
    @Req() req: Request,
  ) {
    const data = await this.facilitiesService.create(
      dto,
      actor,
      this.extractAuditMeta(req),
    );
    return {
      message: 'Fasilitas berhasil ditambahkan.',
      data,
    };
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Perbarui master fasilitas' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateFacilityDto,
    @CurrentUser() actor: AuthenticatedAdmin,
    @Req() req: Request,
  ) {
    const data = await this.facilitiesService.update(
      id,
      dto,
      actor,
      this.extractAuditMeta(req),
    );
    return {
      message: 'Fasilitas berhasil diperbarui.',
      data,
    };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Hapus master fasilitas (ditolak jika masih digunakan)' })
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() actor: AuthenticatedAdmin,
    @Req() req: Request,
  ) {
    const data = await this.facilitiesService.remove(
      id,
      actor,
      this.extractAuditMeta(req),
    );
    return {
      message: 'Fasilitas berhasil dihapus.',
      data,
    };
  }
}
