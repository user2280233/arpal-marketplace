import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { RegisterDto, LoginDto } from './dto';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) throw new ConflictException('Користувач з таким email вже існує');
    if (dto.role === 'EXECUTOR' && !dto.city) throw new ConflictException('Виконавець повинен вказати місто');
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: {
        email: dto.email, passwordHash, fullName: dto.fullName, role: dto.role,
        phone: dto.phone, city: dto.city, companyName: dto.companyName,
      },
    });
    return this.sign(user);
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user) throw new UnauthorizedException('Невірні облікові дані');
    const ok = await bcrypt.compare(dto.password, user.passwordHash);
    if (!ok) throw new UnauthorizedException('Невірні облікові дані');
    return this.sign(user);
  }

  private sign(user: any) {
    const token = this.jwt.sign({ sub: user.id, email: user.email, role: user.role });
    return {
      access_token: token,
      user: { id: user.id, email: user.email, fullName: user.fullName, role: user.role,
              phone: user.phone, city: user.city, companyName: user.companyName, verified: user.verified },
    };
  }
}