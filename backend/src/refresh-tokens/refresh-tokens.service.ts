import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRefreshTokenDto } from './dto/create-refresh-token.dto';
import { UpdateRefreshTokenDto } from './dto/update-refresh-token.dto';

@Injectable()
export class RefreshTokensService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateRefreshTokenDto) {
    await this.ensureUserExists(dto.userId);
    const { expiresAt, ...rest } = dto;
    return this.prisma.refreshToken.create({
      data: { ...rest, expiresAt: new Date(expiresAt) },
    });
  }

  findAll(userId?: string) {
    const where: Prisma.RefreshTokenWhereInput = { userId };
    return this.prisma.refreshToken.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const token = await this.prisma.refreshToken.findUnique({ where: { id } });
    if (!token) {
      throw new NotFoundException(`RefreshToken ${id} not found`);
    }
    return token;
  }

  async update(id: string, dto: UpdateRefreshTokenDto) {
    await this.findOne(id);
    const { expiresAt, userId, ...rest } = dto;
    if (userId) {
      await this.ensureUserExists(userId);
    }
    return this.prisma.refreshToken.update({
      where: { id },
      data: {
        ...rest,
        ...(userId ? { userId } : {}),
        ...(expiresAt ? { expiresAt: new Date(expiresAt) } : {}),
      },
    });
  }

  /** Mark a token as revoked (soft invalidation). */
  async revoke(id: string) {
    await this.findOne(id);
    return this.prisma.refreshToken.update({
      where: { id },
      data: { revokedAt: new Date() },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.refreshToken.delete({ where: { id } });
  }

  private async ensureUserExists(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException(`User ${userId} not found`);
    }
  }
}
