import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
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
}