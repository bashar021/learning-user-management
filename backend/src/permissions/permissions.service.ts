import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';

const include = {
  resourceType: { select: { id: true, name: true } },
  action: { select: { id: true, name: true } },
};

@Injectable()
export class PermissionsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreatePermissionDto) {
    await this.ensureRefsExist(data.resourceTypeId, data.actionId);
    return this.prisma.permission.create({ data, include });
  }

  findAll() {
    return this.prisma.permission.findMany({
      orderBy: { createdAt: 'desc' },
      include,
    });
  }

  async findOne(id: string) {
    const permission = await this.prisma.permission.findUnique({
      where: { id },
      include,
    });
    if (!permission) {
      throw new NotFoundException(`Permission ${id} not found`);
    }
    return permission;
  }

  async update(id: string, data: UpdatePermissionDto) {
    await this.findOne(id);
    await this.ensureRefsExist(data.resourceTypeId, data.actionId);
    return this.prisma.permission.update({ where: { id }, data, include });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.permission.delete({ where: { id } });
  }

  /** Validate the optional resourceType/action references when provided. */
  private async ensureRefsExist(resourceTypeId?: string, actionId?: string) {
    if (resourceTypeId) {
      const rt = await this.prisma.resourceType.findUnique({
        where: { id: resourceTypeId },
      });
      if (!rt) {
        throw new NotFoundException(`ResourceType ${resourceTypeId} not found`);
      }
    }
    if (actionId) {
      const action = await this.prisma.action.findUnique({
        where: { id: actionId },
      });
      if (!action) {
        throw new NotFoundException(`Action ${actionId} not found`);
      }
    }
  }
}
