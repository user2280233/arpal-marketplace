import { Controller, Get, UseGuards } from '@nestjs/common';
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
  
  @Get('overview') 
  async overview(@CurrentUser() u: any) {
    const isExecutor = u.role === 'EXECUTOR';
    const scope = isExecutor ? { providerId: u.id } : { customerId: u.id };
    
    const totalOrders = await this.prisma.order.count({ where: scope });
    const activeProviders = await this.prisma.user.count({ where: { role: 'EXECUTOR', equipment: { some: { active: true } } } });
    const ratingAgg = isExecutor 
      ? await this.prisma.review.aggregate({ where: { providerId: u.id }, _avg: { rating: true }, _count: { _all: true } }) 
      : await this.prisma.review.aggregate({ _avg: { rating: true }, _count: { _all: true } });
      
    const avgRating = Math.round((ratingAgg._avg.rating || 0) * 10) / 10;
    
    // Ось тут ми чітко вказуємо, що це масив об'єктів
    const days: any[] = []; 
    for (let i = 6; i >= 0; i--) {
      const start = new Date(); start.setDate(start.getDate() - i); start.setHours(0,0,0,0);
      const end = new Date(start); end.setDate(end.getDate() + 1);
      const cnt = await this.prisma.order.count({ where: { ...scope, createdAt: { gte: start, lt: end } } });
      const labels = ['Нд','Пн','Вт','Ср','Чт','Пт','Сб'];
      days.push({ date: start.toISOString().slice(0,10), label: labels[start.getDay()], count: cnt });
    }
    
    // Вказуємо (d: any), щоб TypeScript не сварився на розгортання (...d)
    const maxCount = Math.max(...days.map((d: any) => d.count), 1);
    const sparkline = days.map((d: any) => ({ ...d, pct: Math.max(8, Math.round((d.count / maxCount) * 100)) }));
    
    const byRegion = await this.prisma.order.groupBy({ by: ['city'], where: scope, _count: { _all: true }, orderBy: { _count: { city: 'desc' } }, take: 5 });
    
    return { totalOrders, activeProviders, avgRating, reviewsCount: ratingAgg._count._all, sparkline, byRegion: byRegion.map(r => ({ city: r.city, count: r._count._all })) };
  }
}