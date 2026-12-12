import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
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
}