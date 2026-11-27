import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAuditLogDto } from './dto/create-audit-log.dto';
import { UpdateAuditLogDto } from './dto/update-audit-log.dto';

export interface AuditLogFilter {
  action?: string;
  entityType?: string;
  entityId?: string;
  userId?: string;
}

@Injectable()
export class AuditLogsService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateAuditLogDto) {
    const { metadata, ...rest } = dto;
    return this.prisma.auditLog.create({
      data: { ...rest, metadata: this.toJson(metadata) },
    });
  }

  findAll(filter: AuditLogFilter = {}) {
    const where: Prisma.AuditLogWhereInput = {
      action: filter.action,
      entityType: filter.entityType,
      entityId: filter.entityId,
      userId: filter.userId,
    };
    return this.prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const log = await this.prisma.auditLog.findUnique({ where: { id } });
    if (!log) {
      throw new NotFoundException(`AuditLog ${id} not found`);
    }
    return log;
  }

  async update(id: string, dto: UpdateAuditLogDto) {
    await this.findOne(id);
    const { metadata, ...rest } = dto;
    return this.prisma.auditLog.update({
      where: { id },
      data: { ...rest, metadata: this.toJson(metadata) },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.auditLog.delete({ where: { id } });
  }

  /** Normalize optional metadata for a Prisma Json? column. */
  private toJson(
    metadata?: Record<string, unknown>,
  ): Prisma.InputJsonValue | typeof Prisma.JsonNull | undefined {
    if (metadata === undefined) {
      return undefined; // leave the column untouched
    }
    return metadata as Prisma.InputJsonValue;
  }
}
