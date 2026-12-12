import { IsArray, IsBoolean, IsNumber, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';
export class CreateEquipmentDto {
  @IsString() title!: string;
  @IsOptional() @IsString() modelKey?: string;
  @IsOptional() @IsString() brand?: string;
  @IsOptional() @IsString() model?: string;
  @IsOptional() @Type(() => Number) @IsNumber() maxDiameterMm?: number;
  @IsOptional() @Type(() => Number) @IsNumber() maxDiameterHardMm?: number;
  @IsOptional() @IsString() driveType?: string;
  @IsOptional() @Type(() => Number) @IsNumber() capacityM3h?: number;
  @IsOptional() @Type(() => Number) @IsNumber() powerHp?: number;
  @IsOptional() @Type(() => Number) @IsNumber() weightKg?: number;
  @IsOptional() @IsArray() options?: string[];
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsBoolean() active?: boolean;
}
export class UpdateEquipmentDto extends CreateEquipmentDto {}