import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { SearchService } from './search.service';
import { SearchDto } from './dto';
@ApiTags('search')
@Controller('search')
export class SearchController {
  constructor(private svc: SearchService) {}
  @Get('providers') providers(@Query() dto: SearchDto) { return this.svc.searchProviders(dto); }
}