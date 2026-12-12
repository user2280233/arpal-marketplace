import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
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
}