import { IsEmail, IsEnum, IsOptional, IsString, MinLength } from 'class-validator';
import { Role } from '@prisma/client';

export class RegisterDto {
  @IsEmail() email!: string;
  @IsString() @MinLength(6) password!: string;
  @IsString() fullName!: string;
  @IsEnum(Role) role!: Role;
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsString() city?: string;
  @IsOptional() @IsString() companyName?: string;
}
export class LoginDto {
  @IsEmail() email!: string;
  @IsString() password!: string;
}