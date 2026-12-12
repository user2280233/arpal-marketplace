import { Body, Controller, Param, Post, UseGuards, BadRequestException } from '@nestjs/common';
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
}