const fs = require('fs');
const path = require('path');

const files = {
  'src/catalog/arpal-catalog.ts': `export const ARPAL_MODELS = [
  { key: 'LIGHT', title: 'ARPAL Light гілкоруб', driveType: 'Бензиновий', maxDiameterMm: 60, maxDiameterHardMm: 50, capacityM3h: 2, powerHp: 7, weightKg: 115, description: 'Компактний гілкоруб для приватних садиб.' },
  { key: 'CLASSIC', title: 'ARPAL Classic гілкоруб', driveType: 'Бензиновий / ВВП трактора', maxDiameterMm: 80, maxDiameterHardMm: 60, capacityM3h: 4, powerHp: 14, weightKg: 190, description: 'Універсальний гілкоруб для фермерських господарств.' },
  { key: 'PRO', title: 'ARPAL PRO гілкоруб', driveType: 'ВВП трактора / Бензиновий', maxDiameterMm: 120, maxDiameterHardMm: 100, capacityM3h: 8, powerHp: 30, weightKg: 500, description: 'Продуктивний гілкоруб для комерційного використання.' },
  { key: 'MAX', title: 'ARPAL MAX гілкоруб', driveType: 'ВВП трактора / Причіп', maxDiameterMm: 155, maxDiameterHardMm: 140, capacityM3h: 13, powerHp: 55, weightKg: 1150, description: 'Флагманський подрібнювач для великих обсягів.' },
  { key: 'CHIP_LIGHT', title: 'Щепоріз ARPAL Light', driveType: 'Бензиновий', maxDiameterMm: 60, maxDiameterHardMm: 50, capacityM3h: 2, powerHp: 7, weightKg: 120, description: 'Компактний щепоріз для саду.' },
  { key: 'CHIP_PRO', title: 'Щепоріз ARPAL PRO', driveType: 'ВВП трактора / Бензиновий', maxDiameterMm: 120, maxDiameterHardMm: 100, capacityM3h: 9, powerHp: 32, weightKg: 550, description: 'Щепоріз із ситом 15/20 мм та транспортером.' },
  { key: 'CHIP_MAX', title: 'Щепоріз ARPAL MAX', driveType: 'ВВП трактора / Причіп', maxDiameterMm: 150, maxDiameterHardMm: 140, capacityM3h: 12, powerHp: 55, weightKg: 1200, description: 'Промисловий щепоріз для великих обсягів.' },
];

export const CITY_COORDS: Record<string, { lat: number; lng: number; region: string }> = {
  'київ': { lat: 50.4501, lng: 30.5234, region: 'Київська' },
  'вінниця': { lat: 49.2331, lng: 28.4682, region: 'Вінницька' },
  'жмеринка': { lat: 49.0372, lng: 28.1121, region: 'Вінницька' },
  'козятин': { lat: 49.7139, lng: 28.8418, region: 'Вінницька' },
  'бар': { lat: 49.0774, lng: 27.6782, region: 'Вінницька' },
  'могилів-подільський': { lat: 48.4451, lng: 27.7972, region: 'Вінницька' },
  'гайсин': { lat: 48.8091, lng: 29.3905, region: 'Вінницька' },
  'львів': { lat: 49.8397, lng: 24.0297, region: 'Львівська' },
  'ужгород': { lat: 48.6208, lng: 22.2879, region: 'Закарпатська' },
  'івано-франківськ': { lat: 48.9226, lng: 24.7111, region: 'Івано-Франківська' },
  'тернопіль': { lat: 49.5535, lng: 25.5948, region: 'Тернопільська' },
  'хмельницький': { lat: 49.4229, lng: 26.9871, region: 'Хмельницька' },
  'одеса': { lat: 46.4825, lng: 30.7233, region: 'Одеська' },
  'біла церква': { lat: 49.7950, lng: 30.1310, region: 'Київська' },
  'черкаси': { lat: 49.4444, lng: 32.0598, region: 'Черкаська' },
  'полтава': { lat: 49.5883, lng: 34.5514, region: 'Полтавська' },
  'харків': { lat: 49.9935, lng: 36.2304, region: 'Харківська' },
  'дніпро': { lat: 48.4647, lng: 35.0462, region: 'Дніпропетровська' },
  'запоріжжя': { lat: 47.8388, lng: 35.1396, region: 'Запорізька' },
  'миколаїв': { lat: 46.9750, lng: 31.9946, region: 'Миколаївська' },
};

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export function lookupCity(name: string) {
  const key = name.trim().toLowerCase();
  return CITY_COORDS[key] || null;
}`,
  'src/catalog/catalog.controller.ts': `import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ARPAL_MODELS, CITY_COORDS } from './arpal-catalog';
@ApiTags('catalog')
@Controller('catalog')
export class CatalogController {
  @Get('models') models() { return ARPAL_MODELS; }
  @Get('cities') cities() { return Object.entries(CITY_COORDS).map(([k, v]) => ({ name: k, ...v })); }
}`,
  'src/catalog/catalog.module.ts': `import { Module } from '@nestjs/common';
import { CatalogController } from './catalog.controller';
@Module({ controllers: [CatalogController] })
export class CatalogModule {}`,
  'src/equipment/dto.ts': `import { IsArray, IsBoolean, IsNumber, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';
export class CreateEquipmentDto {
  @IsString() title!: string;
  @IsOptional() @IsString() modelKey?: string;
  @IsOptional() @IsString() brand?: string;
  @IsOptional() @IsString() model?: string;
  @IsOptional() @Type(() => Number) @IsNumber() maxDiameterMm?: number;
  @IsOptional() @Type(() => Number) @IsNumber() maxDiameterHardMm?: number;
  @IsOptional() @IsString() driveType?: string;
  @IsOptional() @Type(() => Number) @IsNumber() capacityM3h?: number;
  @IsOptional() @Type(() => Number) @IsNumber() powerHp?: number;
  @IsOptional() @Type(() => Number) @IsNumber() weightKg?: number;
  @IsOptional() @IsArray() options?: string[];
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsBoolean() active?: boolean;
}
export class UpdateEquipmentDto extends CreateEquipmentDto {}`,
  'src/equipment/equipment.controller.ts': `import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { CreateEquipmentDto, UpdateEquipmentDto } from './dto';
@ApiTags('equipment')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.EXECUTOR)
@Controller('equipment')
export class EquipmentController {
  constructor(private prisma: PrismaService) {}
  @Get('my') my(@CurrentUser() u: any) { return this.prisma.equipment.findMany({ where: { providerId: u.id }, include: { services: true } }); }
  @Post() create(@CurrentUser() u: any, @Body() dto: CreateEquipmentDto) { return this.prisma.equipment.create({ data: { ...dto, providerId: u.id } }); }
  @Patch(':id') async update(@CurrentUser() u: any, @Param('id') id: string, @Body() dto: UpdateEquipmentDto) { await this.prisma.equipment.updateMany({ where: { id, providerId: u.id }, data: dto }); return this.prisma.equipment.findUnique({ where: { id } }); }
  @Delete(':id') async remove(@CurrentUser() u: any, @Param('id') id: string) { await this.prisma.equipment.deleteMany({ where: { id, providerId: u.id } }); return { ok: true }; }
}`,
  'src/equipment/equipment.module.ts': `import { Module } from '@nestjs/common';
import { EquipmentController } from './equipment.controller';
@Module({ controllers: [EquipmentController] })
export class EquipmentModule {}`,
  'src/services/dto.ts': `import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';
import { TariffModel } from '@prisma/client';
export class CreateServiceDto {
  @IsOptional() @IsString() equipmentId?: string;
  @IsString() serviceName!: string;
  @Type(() => Number) @IsNumber() priceFrom!: number;
  @IsOptional() @IsString() pricingUnit?: string;
  @IsOptional() @IsEnum(TariffModel) tariffModel?: TariffModel;
  @IsOptional() @Type(() => Number) @IsNumber() minOrderAmount?: number;
}
export class UpdateServiceDto extends CreateServiceDto {}`,
  'src/services/services.controller.ts': `import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { CreateServiceDto, UpdateServiceDto } from './dto';
@ApiTags('services')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.EXECUTOR)
@Controller('services')
export class ServicesController {
  constructor(private prisma: PrismaService) {}
  @Get('my') my(@CurrentUser() u: any) { return this.prisma.service.findMany({ where: { providerId: u.id } }); }
  @Post() create(@CurrentUser() u: any, @Body() dto: CreateServiceDto) { return this.prisma.service.create({ data: { ...dto, providerId: u.id } }); }
  @Patch(':id') async update(@CurrentUser() u: any, @Param('id') id: string, @Body() dto: UpdateServiceDto) { await this.prisma.service.updateMany({ where: { id, providerId: u.id }, data: dto }); return this.prisma.service.findUnique({ where: { id } }); }
  @Delete(':id') async remove(@CurrentUser() u: any, @Param('id') id: string) { await this.prisma.service.deleteMany({ where: { id, providerId: u.id } }); return { ok: true }; }
}`,
  'src/services/services.module.ts': `import { Module } from '@nestjs/common';
import { ServicesController } from './services.controller';
@Module({ controllers: [ServicesController] })
export class ServicesModule {}`,
  'src/areas/dto.ts': `import { IsNumber, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';
export class CreateAreaDto {
  @IsString() city!: string;
  @IsOptional() @IsString() region?: string;
  @Type(() => Number) @IsNumber() radiusKm!: number;
  @IsOptional() @Type(() => Number) @IsNumber() lat?: number;
  @IsOptional() @Type(() => Number) @IsNumber() lng?: number;
}
export class UpdateAreaDto extends CreateAreaDto {}`,
  'src/areas/areas.controller.ts': `import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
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
}`,
  'src/areas/areas.module.ts': `import { Module } from '@nestjs/common';
import { AreasController } from './areas.controller';
@Module({ controllers: [AreasController] })
export class AreasModule {}`,
  'src/calendar/calendar.controller.ts': `import { Body, Controller, Delete, Get, Param, Post, Query, UseGuards, ForbiddenException } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { IsISO8601, IsOptional, IsString } from 'class-validator';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
class BlockDateDto {
  @IsISO8601() date!: string;
  @IsOptional() @IsString() note?: string;
}
@ApiTags('calendar')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('calendar')
export class CalendarController {
  constructor(private prisma: PrismaService) {}
  @Get('my') async my(@CurrentUser() u: any, @Query('month') month?: string) {
    const ref = month ? new Date(month + '-01') : new Date();
    const start = new Date(ref.getFullYear(), ref.getMonth(), 1);
    const end = new Date(ref.getFullYear(), ref.getMonth() + 1, 1);
    const slots = await this.prisma.availability.findMany({ where: { providerId: u.id, date: { gte: start, lt: end } }, include: { order: { select: { id: true, serviceType: true, city: true, status: true } } } });
    const orders = await this.prisma.order.findMany({ where: { providerId: u.id, status: { in: ['CONFIRMED', 'IN_PROGRESS', 'COMPLETED'] }, preferredDate: { gte: start, lt: end } } });
    return { slots, orders };
  }
  @Post('block') async block(@CurrentUser() u: any, @Body() dto: BlockDateDto) {
    const date = new Date(dto.date); date.setHours(0,0,0,0);
    const existing = await this.prisma.availability.findUnique({ where: { providerId_date: { providerId: u.id, date } } });
    if (existing) return this.prisma.availability.update({ where: { id: existing.id }, data: { isBlocked: true, note: dto.note } });
    return this.prisma.availability.create({ data: { providerId: u.id, date, isBlocked: true, note: dto.note } });
  }
  @Delete('block/:id') async unblock(@CurrentUser() u: any, @Param('id') id: string) {
    const slot = await this.prisma.availability.findUnique({ where: { id } });
    if (!slot || slot.providerId !== u.id) throw new ForbiddenException();
    if (slot.orderId) throw new ForbiddenException('Слот зайнятий замовленням');
    await this.prisma.availability.delete({ where: { id } });
    return { ok: true };
  }
}`,
  'src/calendar/calendar.module.ts': `import { Module } from '@nestjs/common';
import { CalendarController } from './calendar.controller';
@Module({ controllers: [CalendarController] })
export class CalendarModule {}`
};

for (const [filePath, content] of Object.entries(files)) {
  const dir = path.dirname(filePath);
  if (dir !== '.') fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(filePath, content.trim(), 'utf8');
  console.log('✅ Створено:', filePath);
}
console.log('🎉 Частину 3 успішно створено!');