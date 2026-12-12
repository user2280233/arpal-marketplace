import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ARPAL_MODELS, CITY_COORDS } from './arpal-catalog';
@ApiTags('catalog')
@Controller('catalog')
export class CatalogController {
  @Get('models') models() { return ARPAL_MODELS; }
  @Get('cities') cities() { return Object.entries(CITY_COORDS).map(([k, v]) => ({ name: k, ...v })); }
}