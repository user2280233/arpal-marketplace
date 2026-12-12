import { IsDateString, IsNumber, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';
export class ProposeDto {
  @Type(() => Number) @IsNumber() proposedPrice!: number;
  @IsOptional() @IsDateString() proposedDate?: string;
  @IsOptional() @IsString() message?: string;
}