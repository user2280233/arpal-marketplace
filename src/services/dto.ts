import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';
import { TariffModel } from '@prisma/client';
export class CreateServiceDto {
  @IsOptional() @IsString() equipmentId?: string;
  @IsString() serviceName!: string;
  @Type(() => Number) @IsNumber() priceFrom!: number;
  @IsOptional() @IsString() pricingUnit?: string;
  @IsOptional() @IsEnum(TariffModel) tariffModel?: TariffModel;
  @IsOptional() @Type(() => Number) @IsNumber() minOrderAmount?: number;
}
export class UpdateServiceDto extends CreateServiceDto {}