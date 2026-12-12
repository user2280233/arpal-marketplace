import { Body, Controller, Delete, Get, Param, Post, Query, UseGuards, ForbiddenException } from '@nestjs/common';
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
}