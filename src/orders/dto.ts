import { IsDateString, IsNumber, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';
export class CreateOrderDto {
  @IsString() customerName!: string;
  @IsString() phone!: string;
  @IsString() city!: string;
  @IsString() serviceType!: string;
  @IsOptional() @Type(() => Number) @IsNumber() volumeM3?: number;
  @IsOptional() @Type(() => Number) @IsNumber() branchDiameterMm?: number;
  @IsOptional() @Type(() => Number) @IsNumber() durationHours?: number;
  @IsOptional() @IsDateString() preferredDate?: string;
  @IsOptional() @IsString() details?: string;
  @IsOptional() @IsString() providerId?: string;
  @IsOptional() @IsString() equipmentId?: string;
}
export class UpdateStatusDto { @IsString() status!: string; }