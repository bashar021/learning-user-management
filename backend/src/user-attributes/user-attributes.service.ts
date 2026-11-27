import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserAttributeDto } from './dto/create-user-attribute.dto';
import { UpdateUserAttributeDto } from './dto/update-user-attribute.dto';

@Injectable()
export class UserAttributesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateUserAttributeDto) {
    await this.ensureUserExists(dto.userId);

    const existing = await this.prisma.userAttribute.findUnique({
      where: { userId_key: { userId: dto.userId, key: dto.key } },
    });
    if (existing) {
      throw new ConflictException(
        `Attribute "${dto.key}" already set for this user`,
      );
    }

    return this.prisma.userAttribute.create({ data: dto });
  }

  findAll(userId?: string) {
    const where: Prisma.UserAttributeWhereInput = { userId };
    return this.prisma.userAttribute.findMany({
      where,
      orderBy: { key: 'asc' },
    });
  }

  async findOne(id: string) {
    const attribute = await this.prisma.userAttribute.findUnique({
      where: { id },
    });
    if (!attribute) {
      throw new NotFoundException(`UserAttribute ${id} not found`);
    }
    return attribute;
  }

  async update(id: string, dto: UpdateUserAttributeDto) {
    await this.findOne(id);
    if (dto.userId) {
      await this.ensureUserExists(dto.userId);
    }
    return this.prisma.userAttribute.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.userAttribute.delete({ where: { id } });
  }

  /** All attributes for a user as a flat { key: value } map (handy for ABAC). */
  async findMapForUser(userId: string) {
    await this.ensureUserExists(userId);
    const attributes = await this.prisma.userAttribute.findMany({
      where: { userId },
    });
    return attributes.reduce<Record<string, string>>((acc, a) => {
      acc[a.key] = a.value;
      return acc;
    }, {});
  }

  private async ensureUserExists(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException(`User ${userId} not found`);
    }
  }
}
