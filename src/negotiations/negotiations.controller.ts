import { Body, Controller, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { NegotiationsService } from './negotiations.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ProposeDto } from './dto';

@ApiTags('negotiations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller()
export class NegotiationsController {
  constructor(private svc: NegotiationsService) {}
  @Post('orders/:id/negotiations') propose(@CurrentUser() u: any, @Param('id') id: string, @Body() dto: ProposeDto) { return this.svc.propose(u.id, u.role, id, dto); }
  @Post('negotiations/:id/accept') accept(@CurrentUser() u: any, @Param('id') id: string) { return this.svc.accept(u.id, u.role, id); }
  @Post('negotiations/:id/reject') reject(@CurrentUser() u: any, @Param('id') id: string) { return this.svc.reject(u.id, u.role, id); }
}