import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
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
}