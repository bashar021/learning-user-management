import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePolicyDto } from './dto/create-policy.dto';
import { UpdatePolicyDto } from './dto/update-policy.dto';

@Injectable()
export class PoliciesService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreatePolicyDto) {
    const { document, ...rest } = dto;
    return this.prisma.policy.create({
      data: { ...rest, document: this.toJson(document) },
    });
  }

  findAll() {
    return this.prisma.policy.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async findOne(id: string) {
    const policy = await this.prisma.policy.findUnique({ where: { id } });
    if (!policy) {
      throw new NotFoundException(`Policy ${id} not found`);
    }
    return policy;
  }

  async update(id: string, dto: UpdatePolicyDto) {
    await this.findOne(id);
    const { document, ...rest } = dto;
    return this.prisma.policy.update({
      where: { id },
      data: { ...rest, document: this.toJson(document) },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.policy.delete({ where: { id } });
  }

  /** Normalize optional document for a Prisma Json? column. */
  private toJson(
    document?: Record<string, unknown>,
  ): Prisma.InputJsonValue | undefined {
    if (document === undefined) {
      return undefined; // leave the column untouched
    }
    return document as Prisma.InputJsonValue;
  }
}
