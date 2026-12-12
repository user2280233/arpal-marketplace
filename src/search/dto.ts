import { IsDateString, IsNumber, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';
export class SearchDto {
  @IsOptional() @IsString() city?: string;
  @IsOptional() @IsString() serviceType?: string;
  @IsOptional() @Type(() => Number) @IsNumber() maxPrice?: number;
  @IsOptional() @Type(() => Number) @IsNumber() maxDiameterMm?: number;
  @IsOptional() @IsDateString() availableDate?: string;
}