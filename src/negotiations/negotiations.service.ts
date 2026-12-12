import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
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
}