import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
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
}