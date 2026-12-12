import { Module } from '@nestjs/common';
import { PaymentsController } from './payments.controller';
import { PaymentsService, MockPaymentProvider } from './payments.service';
@Module({ providers: [PaymentsService, MockPaymentProvider], controllers: [PaymentsController] })
export class PaymentsModule {}