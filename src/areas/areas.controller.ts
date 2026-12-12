import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { CreateAreaDto, UpdateAreaDto } from './dto';
import { lookupCity } from '../catalog/arpal-catalog';
@ApiTags('areas')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.EXECUTOR)
@Controller('areas')
export class AreasController {
  constructor(private prisma: PrismaService) {}
  @Get('my') my(@CurrentUser() u: any) { return this.prisma.serviceArea.findMany({ where: { providerId: u.id } }); }
  @Post() create(@CurrentUser() u: any, @Body() dto: CreateAreaDto) { const c = lookupCity(dto.city); return this.prisma.serviceArea.create({ data: { providerId: u.id, city: dto.city, region: dto.region || c?.region, radiusKm: dto.radiusKm, lat: dto.lat ?? c?.lat, lng: dto.lng ?? c?.lng } }); }
  @Patch(':id') async update(@CurrentUser() u: any, @Param('id') id: string, @Body() dto: UpdateAreaDto) { const c = lookupCity(dto.city); await this.prisma.serviceArea.updateMany({ where: { id, providerId: u.id }, data: { ...dto, lat: dto.lat ?? c?.lat, lng: dto.lng ?? c?.lng, region: dto.region || c?.region } }); return this.prisma.serviceArea.findUnique({ where: { id } }); }
  @Delete(':id') async remove(@CurrentUser() u: any, @Param('id') id: string) { await this.prisma.serviceArea.deleteMany({ where: { id, providerId: u.id } }); return { ok: true }; }
}