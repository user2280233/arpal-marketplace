const fs = require('fs');
const path = require('path');

const files = {
  'src/app.module.ts': `import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { EquipmentModule } from './equipment/equipment.module';
import { ServicesModule } from './services/services.module';
import { AreasModule } from './areas/areas.module';
import { CalendarModule } from './calendar/calendar.module';
import { SearchModule } from './search/search.module';
import { OrdersModule } from './orders/orders.module';
import { NegotiationsModule } from './negotiations/negotiations.module';
import { ReviewsModule } from './reviews/reviews.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { PaymentsModule } from './payments/payments.module';
import { CatalogModule } from './catalog/catalog.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule, AuthModule, UsersModule, EquipmentModule, ServicesModule, AreasModule,
    CalendarModule, SearchModule, OrdersModule, NegotiationsModule,
    ReviewsModule, AnalyticsModule, PaymentsModule, CatalogModule,
  ],
})
export class AppModule {}`,
  'src/search/dto.ts': `import { IsDateString, IsNumber, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';
export class SearchDto {
  @IsOptional() @IsString() city?: string;
  @IsOptional() @IsString() serviceType?: string;
  @IsOptional() @Type(() => Number) @IsNumber() maxPrice?: number;
  @IsOptional() @Type(() => Number) @IsNumber() maxDiameterMm?: number;
  @IsOptional() @IsDateString() availableDate?: string;
}`,
  'src/search/search.service.ts': `import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SearchDto } from './dto';
import { haversineKm, lookupCity } from '../catalog/arpal-catalog';

@Injectable()
export class SearchService {
  constructor(private prisma: PrismaService) {}
  async searchProviders(q: SearchDto) {
    const equipments = await this.prisma.equipment.findMany({ where: { active: true }, include: { provider: { include: { areas: true } }, services: true } });
    const searchCity = q.city?.trim() ? lookupCity(q.city) : null;
    const searchCityRaw = q.city?.trim().toLowerCase() || '';
    const availabilityFilter: Record<string, boolean> = {};
    if (q.availableDate) {
      const d = new Date(q.availableDate); d.setHours(0,0,0,0);
      const busy = await this.prisma.availability.findMany({ where: { date: d, isBlocked: true }, select: { providerId: true } });
      busy.forEach(b => { availabilityFilter[b.providerId] = true; });
    }
    const ratings = await this.prisma.review.groupBy({ by: ['providerId'], _avg: { rating: true }, _count: { _all: true } });
    const ratingMap = new Map(ratings.map(r => [r.providerId, { avg: r._avg.rating || 0, count: r._count._all }]));
    const results = [];
    for (const eq of equipments) {
      if (q.maxDiameterMm && (eq.maxDiameterMm || 0) < q.maxDiameterMm) continue;
      const matchingServices = eq.services.filter(s => !q.serviceType || s.serviceName === q.serviceType);
      if (q.serviceType && matchingServices.length === 0) continue;
      const priceCandidates = matchingServices.length ? matchingServices : eq.services;
      const minPrice = priceCandidates.length ? Math.min(...priceCandidates.map(s => Number(s.priceFrom))) : null;
      if (q.maxPrice && minPrice !== null && minPrice > q.maxPrice) continue;
      if (minPrice === null) continue;
      if (q.availableDate && availabilityFilter[eq.providerId]) continue;
      let distanceKm: number | null = null;
      let cityMatch = false;
      if (q.city) {
        if (searchCity) {
          for (const a of eq.provider.areas) {
            if (a.lat != null && a.lng != null) {
              const d = haversineKm(searchCity.lat, searchCity.lng, a.lat, a.lng);
              if (d <= a.radiusKm) { if (distanceKm === null || d < distanceKm) distanceKm = Math.round(d * 10) / 10; cityMatch = true; }
            }
            if (a.city.toLowerCase() === searchCityRaw) cityMatch = true;
          }
        } else { cityMatch = eq.provider.areas.some(a => a.city.toLowerCase().includes(searchCityRaw)); }
        if (!cityMatch) continue;
      }
      const rt = ratingMap.get(eq.providerId) || { avg: 0, count: 0 };
      const coverIndex = 1 + (results.length % 3);
      results.push({
        id: eq.id, title: eq.title, brand: eq.brand, model: eq.model, modelKey: eq.modelKey,
        maxDiameterMm: eq.maxDiameterMm, maxDiameterHardMm: eq.maxDiameterHardMm, driveType: eq.driveType,
        capacityM3h: eq.capacityM3h, powerHp: eq.powerHp, weightKg: eq.weightKg, options: eq.options, description: eq.description,
        providerId: eq.providerId, providerName: eq.provider.fullName, providerCompany: eq.provider.companyName,
        providerCity: eq.provider.city, providerVerified: eq.provider.verified, providerDescription: eq.provider.description,
        providerRating: Math.round(rt.avg * 10) / 10, providerReviews: rt.count,
        serviceTypes: Array.from(new Set(eq.services.map(s => s.serviceName))), minPrice: minPrice !== null ? Number(minPrice) : null,
        distanceKm, coverIndex,
      });
    }
    results.sort((a, b) => b.providerRating - a.providerRating || (a.minPrice || 0) - (b.minPrice || 0));
    return results;
  }
}`,
  'src/search/search.controller.ts': `import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { SearchService } from './search.service';
import { SearchDto } from './dto';
@ApiTags('search')
@Controller('search')
export class SearchController {
  constructor(private svc: SearchService) {}
  @Get('providers') providers(@Query() dto: SearchDto) { return this.svc.searchProviders(dto); }
}`,
  'src/search/search.module.ts': `import { Module } from '@nestjs/common';
import { SearchService } from './search.service';
import { SearchController } from './search.controller';
@Module({ providers: [SearchService], controllers: [SearchController] })
export class SearchModule {}`,
  'src/orders/dto.ts': `import { IsDateString, IsNumber, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';
export class CreateOrderDto {
  @IsString() customerName!: string;
  @IsString() phone!: string;
  @IsString() city!: string;
  @IsString() serviceType!: string;
  @IsOptional() @Type(() => Number) @IsNumber() volumeM3?: number;
  @IsOptional() @Type(() => Number) @IsNumber() branchDiameterMm?: number;
  @IsOptional() @Type(() => Number) @IsNumber() durationHours?: number;
  @IsOptional() @IsDateString() preferredDate?: string;
  @IsOptional() @IsString() details?: string;
  @IsOptional() @IsString() providerId?: string;
  @IsOptional() @IsString() equipmentId?: string;
}
export class UpdateStatusDto { @IsString() status!: string; }`,
  'src/orders/orders.service.ts': `import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { OrderStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto } from './dto';

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}
  async list(userId: string, role: string) {
    if (role === 'CUSTOMER') {
      return this.prisma.order.findMany({
        where: { customerId: userId },
        include: { provider: { select: { id: true, fullName: true, city: true } }, equipment: { select: { id: true, title: true } }, negotiations: { orderBy: { createdAt: 'desc' }, include: { provider: { select: { fullName: true } } } }, review: true },
        orderBy: { createdAt: 'desc' },
      });
    }
    if (role === 'EXECUTOR') {
      const me = await this.prisma.user.findUnique({ where: { id: userId }, include: { areas: true } });
      return this.prisma.order.findMany({
        where: { OR: [ { providerId: userId }, { status: 'PENDING', providerId: null, AND: [{ city: { in: (me?.areas || []).map(a => a.city) } }] } ] },
        include: { customer: { select: { id: true, fullName: true, phone: true } }, equipment: { select: { id: true, title: true } }, negotiations: { orderBy: { createdAt: 'desc' }, include: { provider: { select: { fullName: true } } } } },
        orderBy: { createdAt: 'desc' },
      });
    }
    throw new ForbiddenException();
  }
  async get(userId: string, role: string, id: string) {
    const order = await this.prisma.order.findUnique({ where: { id }, include: { customer: { select: { id: true, fullName: true, phone: true } }, provider: { select: { id: true, fullName: true, phone: true } }, equipment: true, negotiations: { orderBy: { createdAt: 'desc' }, include: { provider: { select: { id: true, fullName: true } } } }, review: true } });
    if (!order) throw new NotFoundException();
    if (role === 'CUSTOMER' && order.customerId !== userId) throw new ForbiddenException();
    if (role === 'EXECUTOR' && order.providerId !== userId) { if (!(order.status === 'PENDING' && order.providerId === null)) throw new ForbiddenException(); }
    return order;
  }
  async create(customerId: string, dto: CreateOrderDto) {
    return this.prisma.order.create({
      data: { customerId, customerName: dto.customerName, phone: dto.phone, city: dto.city, serviceType: dto.serviceType, volumeM3: dto.volumeM3, branchDiameterMm: dto.branchDiameterMm, durationHours: dto.durationHours, preferredDate: dto.preferredDate ? new Date(dto.preferredDate) : null, details: dto.details, providerId: dto.providerId || null, equipmentId: dto.equipmentId || null, status: 'PENDING' },
    });
  }
  async changeStatus(userId: string, role: string, id: string, status: string) {
    const order = await this.prisma.order.findUnique({ where: { id }, include: { availability: true } });
    if (!order) throw new NotFoundException();
    if (!['CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'].includes(status)) throw new BadRequestException('Недопустимий статус');
    const isCustomer = order.customerId === userId;
    const isProvider = order.providerId === userId;
    if (!isCustomer && !isProvider) throw new ForbiddenException();
    if (status === 'CANCELLED') {
      if (order.status === 'IN_PROGRESS' || order.status === 'COMPLETED') throw new BadRequestException('Не можна скасувати на цьому етапі');
      if (order.availability.length) await this.prisma.availability.deleteMany({ where: { orderId: order.id } });
      return this.prisma.order.update({ where: { id }, data: { status: 'CANCELLED' } });
    }
    if (!isProvider) throw new ForbiddenException('Тільки виконавець може змінити цей статус');
    return this.prisma.order.update({ where: { id }, data: { status: status as OrderStatus } });
  }
}`,
  'src/orders/orders.controller.ts': `import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { OrdersService } from './orders.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { CreateOrderDto, UpdateStatusDto } from './dto';

@ApiTags('orders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('orders')
export class OrdersController {
  constructor(private svc: OrdersService) {}
  @Get('my') list(@CurrentUser() u: any) { return this.svc.list(u.id, u.role); }
  @Get(':id') get(@CurrentUser() u: any, @Param('id') id: string) { return this.svc.get(u.id, u.role, id); }
  @Post() @Roles(Role.CUSTOMER) create(@CurrentUser() u: any, @Body() dto: CreateOrderDto) { return this.svc.create(u.id, dto); }
  @Patch(':id/status') changeStatus(@CurrentUser() u: any, @Param('id') id: string, @Body() dto: UpdateStatusDto) { return this.svc.changeStatus(u.id, u.role, id, dto.status); }
}`,
  'src/orders/orders.module.ts': `import { Module } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';
@Module({ providers: [OrdersService], controllers: [OrdersController] })
export class OrdersModule {}`,
  'src/negotiations/dto.ts': `import { IsDateString, IsNumber, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';
export class ProposeDto {
  @Type(() => Number) @IsNumber() proposedPrice!: number;
  @IsOptional() @IsDateString() proposedDate?: string;
  @IsOptional() @IsString() message?: string;
}`,
  'src/negotiations/negotiations.service.ts': `import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { NegotiationStatus, OrderStatus, Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { ProposeDto } from './dto';

@Injectable()
export class NegotiationsService {
  constructor(private prisma: PrismaService) {}
  private async loadOrder(id: string) {
    const o = await this.prisma.order.findUnique({ where: { id } });
    if (!o) throw new NotFoundException('Замовлення не знайдено');
    return o;
  }
  async propose(userId: string, role: Role, orderId: string, dto: ProposeDto) {
    const order = await this.loadOrder(orderId);
    if (role === Role.EXECUTOR) {
      if (order.providerId && order.providerId !== userId) throw new ForbiddenException();
      if (order.status === 'CANCELLED' || order.status === 'COMPLETED') throw new BadRequestException('Замовлення закрито');
      if (!order.providerId) await this.prisma.order.update({ where: { id: orderId }, data: { providerId: userId } });
    } else if (order.customerId !== userId) throw new ForbiddenException();
    const neg = await this.prisma.negotiation.create({
      data: { orderId, providerId: order.providerId || userId, proposedBy: role, proposedPrice: dto.proposedPrice, proposedDate: dto.proposedDate ? new Date(dto.proposedDate) : null, message: dto.message, status: NegotiationStatus.PENDING },
    });
    await this.prisma.order.update({ where: { id: orderId }, data: { status: OrderStatus.NEGOTIATION } });
    return neg;
  }
  async accept(userId: string, role: Role, negId: string) {
    const neg = await this.prisma.negotiation.findUnique({ where: { id: negId }, include: { order: true } });
    if (!neg) throw new NotFoundException();
    const order = neg.order;
    if (role === Role.CUSTOMER && neg.proposedBy !== Role.EXECUTOR) throw new BadRequestException('Приймати може замовник');
    if (role === Role.EXECUTOR && neg.proposedBy !== Role.CUSTOMER) throw new BadRequestException('Приймати може виконавець');
    if (role === Role.CUSTOMER && order.customerId !== userId) throw new ForbiddenException();
    if (role === Role.EXECUTOR && order.providerId !== userId) throw new ForbiddenException();
    await this.prisma.negotiation.update({ where: { id: negId }, data: { status: NegotiationStatus.ACCEPTED } });
    await this.prisma.negotiation.updateMany({ where: { orderId: order.id, id: { not: negId } }, data: { status: NegotiationStatus.REJECTED } });
    const providerId = order.providerId || neg.providerId;
    const date = neg.proposedDate || order.preferredDate || new Date();
    await this.prisma.order.update({ where: { id: order.id }, data: { status: OrderStatus.CONFIRMED, providerId, agreedPrice: neg.proposedPrice, preferredDate: date } });
    const d = new Date(date); d.setHours(0,0,0,0);
    await this.prisma.availability.upsert({ where: { providerId_date: { providerId, date: d } }, update: { isBlocked: true, orderId: order.id, note: 'Замовлення підтверджено' }, create: { providerId, date: d, isBlocked: true, orderId: order.id, note: 'Замовлення підтверджено' } });
    return { ok: true };
  }
  async reject(userId: string, role: Role, negId: string) {
    const neg = await this.prisma.negotiation.findUnique({ where: { id: negId }, include: { order: true } });
    if (!neg) throw new NotFoundException();
    const order = neg.order;
    const isCustomer = order.customerId === userId;
    const isProvider = order.providerId === userId || neg.providerId === userId;
    if (!isCustomer && !isProvider) throw new ForbiddenException();
    await this.prisma.negotiation.update({ where: { id: negId }, data: { status: NegotiationStatus.REJECTED } });
    const pending = await this.prisma.negotiation.count({ where: { orderId: order.id, status: NegotiationStatus.PENDING, id: { not: negId } } });
    if (pending === 0 && order.status === 'NEGOTIATION') await this.prisma.order.update({ where: { id: order.id }, data: { status: OrderStatus.PENDING } });
    return { ok: true };
  }
}`,
  'src/negotiations/negotiations.controller.ts': `import { Body, Controller, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { NegotiationsService } from './negotiations.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ProposeDto } from './dto';

@ApiTags('negotiations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller()
export class NegotiationsController {
  constructor(private svc: NegotiationsService) {}
  @Post('orders/:id/negotiations') propose(@CurrentUser() u: any, @Param('id') id: string, @Body() dto: ProposeDto) { return this.svc.propose(u.id, u.role, id, dto); }
  @Post('negotiations/:id/accept') accept(@CurrentUser() u: any, @Param('id') id: string) { return this.svc.accept(u.id, u.role, id); }
  @Post('negotiations/:id/reject') reject(@CurrentUser() u: any, @Param('id') id: string) { return this.svc.reject(u.id, u.role, id); }
}`,
  'src/negotiations/negotiations.module.ts': `import { Module } from '@nestjs/common';
import { NegotiationsService } from './negotiations.service';
import { NegotiationsController } from './negotiations.controller';
@Module({ providers: [NegotiationsService], controllers: [NegotiationsController] })
export class NegotiationsModule {}`,
  'src/reviews/reviews.controller.ts': `import { Body, Controller, Param, Post, UseGuards, BadRequestException } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

class CreateReviewDto {
  @IsInt() @Min(1) @Max(5) rating!: number;
  @IsOptional() @IsString() comment?: string;
}
@ApiTags('reviews')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.CUSTOMER)
@Controller()
export class ReviewsController {
  constructor(private prisma: PrismaService) {}
  @Post('orders/:id/review') async create(@CurrentUser() u: any, @Param('id') id: string, @Body() dto: CreateReviewDto) {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) throw new BadRequestException('Замовлення не знайдено');
    if (order.customerId !== u.id) throw new BadRequestException('Це не ваше замовлення');
    if (order.status !== 'COMPLETED') throw new BadRequestException('Відгук можна залишити лише після «Виконано»');
    if (!order.providerId) throw new BadRequestException('Немає виконавця');
    const existing = await this.prisma.review.findUnique({ where: { orderId: id } });
    if (existing) throw new BadRequestException('Відгук уже залишено');
    return this.prisma.review.create({ data: { orderId: id, customerId: u.id, providerId: order.providerId, rating: dto.rating, comment: dto.comment } });
  }
}`,
  'src/reviews/reviews.module.ts': `import { Module } from '@nestjs/common';
import { ReviewsController } from './reviews.controller';
@Module({ controllers: [ReviewsController] })
export class ReviewsModule {}`,
  'src/analytics/analytics.controller.ts': `import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('analytics')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('analytics')
export class AnalyticsController {
  constructor(private prisma: PrismaService) {}
  @Get('overview') async overview(@CurrentUser() u: any) {
    const isExecutor = u.role === 'EXECUTOR';
    const scope = isExecutor ? { providerId: u.id } : { customerId: u.id };
    const totalOrders = await this.prisma.order.count({ where: scope });
    const activeProviders = await this.prisma.user.count({ where: { role: 'EXECUTOR', equipment: { some: { active: true } } } });
    const ratingAgg = isExecutor ? await this.prisma.review.aggregate({ where: { providerId: u.id }, _avg: { rating: true }, _count: { _all: true } }) : await this.prisma.review.aggregate({ _avg: { rating: true }, _count: { _all: true } });
    const avgRating = Math.round((ratingAgg._avg.rating || 0) * 10) / 10;
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const start = new Date(); start.setDate(start.getDate() - i); start.setHours(0,0,0,0);
      const end = new Date(start); end.setDate(end.getDate() + 1);
      const cnt = await this.prisma.order.count({ where: { ...scope, createdAt: { gte: start, lt: end } } });
      const labels = ['Нд','Пн','Вт','Ср','Чт','Пт','Сб'];
      days.push({ date: start.toISOString().slice(0,10), label: labels[start.getDay()], count: cnt });
    }
    const maxCount = Math.max(...days.map(d => d.count), 1);
    const sparkline = days.map(d => ({ ...d, pct: Math.max(8, Math.round((d.count / maxCount) * 100)) }));
    const byRegion = await this.prisma.order.groupBy({ by: ['city'], where: scope, _count: { _all: true }, orderBy: { _count: { city: 'desc' } }, take: 5 });
    return { totalOrders, activeProviders, avgRating, reviewsCount: ratingAgg._count._all, sparkline, byRegion: byRegion.map(r => ({ city: r.city, count: r._count._all })) };
  }
}`,
  'src/analytics/analytics.module.ts': `import { Module } from '@nestjs/common';
import { AnalyticsController } from './analytics.controller';
@Module({ controllers: [AnalyticsController] })
export class AnalyticsModule {}`,
  'src/payments/payments.service.ts': `import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface PaymentProvider { createPayment(orderId: string, amount: number): Promise<{ status: string; providerRef: string }>; }
@Injectable()
export class MockPaymentProvider implements PaymentProvider {
  async createPayment(orderId: string, _amount: number) { return { status: 'PAID', providerRef: 'MOCK-' + orderId.slice(0, 8) }; }
}
@Injectable()
export class PaymentsService {
  constructor(private prisma: PrismaService, private provider: MockPaymentProvider) {}
  async pay(userId: string, role: string, orderId: string) {
    const order = await this.prisma.order.findUnique({ where: { id: orderId } });
    if (!order) throw new NotFoundException();
    if (order.customerId !== userId) throw new BadRequestException('Тільки замовник може оплатити');
    if (!['CONFIRMED', 'IN_PROGRESS', 'COMPLETED'].includes(order.status)) throw new BadRequestException('Оплата доступна лише для підтвердженого замовлення');
    if (order.paymentStatus === 'PAID') throw new BadRequestException('Уже оплачено');
    await this.prisma.order.update({ where: { id: orderId }, data: { paymentStatus: 'PENDING' } });
    const res = await this.provider.createPayment(orderId, Number(order.agreedPrice || 0));
    return this.prisma.order.update({ where: { id: orderId }, data: { paymentStatus: res.status === 'PAID' ? 'PAID' : 'PENDING' } });
  }
}`,
  'src/payments/payments.controller.ts': `import { Controller, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('payments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.CUSTOMER)
@Controller('payments')
export class PaymentsController {
  constructor(private svc: PaymentsService) {}
  @Post(':orderId/pay') pay(@CurrentUser() u: any, @Param('orderId') id: string) { return this.svc.pay(u.id, u.role, id); }
}`,
  'src/payments/payments.module.ts': `import { Module } from '@nestjs/common';
import { PaymentsController } from './payments.controller';
import { PaymentsService, MockPaymentProvider } from './payments.service';
@Module({ providers: [PaymentsService, MockPaymentProvider], controllers: [PaymentsController] })
export class PaymentsModule {}`,
  'prisma/seed.ts': `import { PrismaClient, Role, OrderStatus, TariffModel, PaymentStatus, NegotiationStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { ARPAL_MODELS, CITY_COORDS } from '../src/catalog/arpal-catalog';

const prisma = new PrismaClient();
const today = new Date();
const addDays = (d: number) => { const x = new Date(today); x.setDate(x.getDate() + d); x.setHours(0,0,0,0); return x; };

async function main() {
  console.log('Seeding ARPAL PoC database…');
  await prisma.review.deleteMany(); await prisma.negotiation.deleteMany(); await prisma.availability.deleteMany();
  await prisma.order.deleteMany(); await prisma.service.deleteMany(); await prisma.equipment.deleteMany();
  await prisma.serviceArea.deleteMany(); await prisma.user.deleteMany();

  const pass = await bcrypt.hash('Demo1234!', 10);
  const customer = await prisma.user.create({ data: { email: 'customer@arpal.demo', passwordHash: pass, fullName: 'Марія Коваленко', role: Role.CUSTOMER, phone: '+380671112233', city: 'Вінниця', verified: true } });

  const e1 = await prisma.user.create({ data: { email: 'executor@arpal.demo', passwordHash: pass, fullName: 'Олександр Петренко', role: Role.EXECUTOR, phone: '+380501234567', city: 'Вінниця', companyName: 'Petrenko Green Tech', verified: true, description: 'Професійне подрібнення гілля у Вінниці та області.' } });
  const e2 = await prisma.user.create({ data: { email: 'executor2@arpal.demo', passwordHash: pass, fullName: 'Сергій Мельник', role: Role.EXECUTOR, phone: '+380671234567', city: 'Жмеринка', companyName: 'Мельник Агро', verified: true, description: 'Мобільний виїзд по Жмеринському району.' } });
  const e3 = await prisma.user.create({ data: { email: 'executor3@arpal.demo', passwordHash: pass, fullName: 'Ірина Бондаренко', role: Role.EXECUTOR, phone: '+380931234567', city: 'Вінниця', companyName: 'Green Service', verified: true, description: 'Комплексне прибирання територій.' } });

  const model = (key: string) => ARPAL_MODELS.find(m => m.key === key)!;
  const eq1 = await prisma.equipment.create({ data: { providerId: e1.id, modelKey: 'PRO', title: model('PRO').title, brand: 'ARPAL', model: 'PRO', maxDiameterMm: 120, maxDiameterHardMm: 100, driveType: model('PRO').driveType, capacityM3h: 8, powerHp: 30, weightKg: 500, options: ['transporter'], description: 'Продуктивний подрібнювач ARPAL PRO.', active: true } });
  const eq2 = await prisma.equipment.create({ data: { providerId: e2.id, modelKey: 'CLASSIC', title: 'Garden Chipper 90', brand: 'ARPAL', model: 'CLASSIC', maxDiameterMm: 80, maxDiameterHardMm: 60, driveType: model('CLASSIC').driveType, capacityM3h: 4, powerHp: 14, weightKg: 190, description: 'Компактне рішення для садів.', active: true } });
  const eq3 = await prisma.equipment.create({ data: { providerId: e3.id, modelKey: 'MAX', title: 'Arpal Mobile XL', brand: 'ARPAL', model: 'MAX', maxDiameterMm: 155, maxDiameterHardMm: 140, driveType: model('MAX').driveType, capacityM3h: 13, powerHp: 55, weightKg: 1150, options: ['transporter'], description: 'Комплексна послуга.', active: true } });

  await prisma.service.createMany({ data: [
    { providerId: e1.id, equipmentId: eq1.id, serviceName: 'Подрібнення гілля', priceFrom: 1200, pricingUnit: 'за виїзд', tariffModel: TariffModel.PER_TRIP, minOrderAmount: 1200 },
    { providerId: e2.id, equipmentId: eq2.id, serviceName: 'Подрібнення гілля', priceFrom: 950, pricingUnit: 'за виїзд', tariffModel: TariffModel.PER_TRIP },
    { providerId: e3.id, equipmentId: eq3.id, serviceName: 'Комплексне прибирання', priceFrom: 1800, pricingUnit: 'за виїзд', tariffModel: TariffModel.PER_TRIP },
  ]});

  const areaFor = (u: any, city: string, radius: number) => { const c = CITY_COORDS[city.toLowerCase()]; return { providerId: u.id, city, region: c?.region, radiusKm: radius, lat: c?.lat, lng: c?.lng }; };
  await prisma.serviceArea.createMany({ data: [ areaFor(e1, 'Вінниця', 25), areaFor(e2, 'Жмеринка', 35), areaFor(e3, 'Вінниця', 50) ]});

  await prisma.order.create({ data: { customerId: customer.id, providerId: e1.id, equipmentId: eq1.id, customerName: customer.fullName, phone: customer.phone!, city: 'Вінниця', serviceType: 'Подрібнення гілля', volumeM3: 5, branchDiameterMm: 80, preferredDate: addDays(3), details: 'Ділянка 10 соток.', status: OrderStatus.NEGOTIATION } });
  await prisma.order.create({ data: { customerId: customer.id, customerName: customer.fullName, phone: customer.phone!, city: 'Вінниця', serviceType: 'Подрібнення гілля', volumeM3: 8, branchDiameterMm: 100, preferredDate: addDays(5), status: OrderStatus.PENDING } });

  console.log('✓ Seed complete. Demo password: Demo1234!');
}
main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());`
};

for (const [filePath, content] of Object.entries(files)) {
  const dir = path.dirname(filePath);
  if (dir !== '.') fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(filePath, content.trim(), 'utf8');
  console.log('✅ Створено:', filePath);
}
console.log('🎉 Частину 4 (Бекенд) успішно створено!');