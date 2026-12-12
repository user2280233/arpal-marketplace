import { IsNumber, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';
export class CreateAreaDto {
  @IsString() city!: string;
  @IsOptional() @IsString() region?: string;
  @Type(() => Number) @IsNumber() radiusKm!: number;
  @IsOptional() @Type(() => Number) @IsNumber() lat?: number;
  @IsOptional() @Type(() => Number) @IsNumber() lng?: number;
}
export class UpdateAreaDto extends CreateAreaDto {}