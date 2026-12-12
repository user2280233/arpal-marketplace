import { Module } from '@nestjs/common';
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
export class AppModule {}