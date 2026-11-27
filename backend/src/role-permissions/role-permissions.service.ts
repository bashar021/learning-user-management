import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRolePermissionDto } from './dto/create-role-permission.dto';
import { UpdateRolePermissionDto } from './dto/update-role-permission.dto';

const include = {
  role: { select: { id: true, name: true, description: true } },
  permission: { select: { id: true, name: true, description: true } },
};

@Injectable()
export class RolePermissionsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateRolePermissionDto) {
    await this.ensureRoleAndPermissionExist(dto.roleId, dto.permissionId);

    const existing = await this.prisma.rolePermission.findUnique({
      where: {
        roleId_permissionId: {
          roleId: dto.roleId,
          permissionId: dto.permissionId,
        },
      },
    });
    if (existing) {
      throw new ConflictException(
        'This permission is already assigned to the role',
      );
    }

    return this.prisma.rolePermission.create({ data: dto, include });
  }

  findAll() {
    return this.prisma.rolePermission.findMany({
      orderBy: { assignedAt: 'desc' },
      include,
    });
  }

  async findOne(id: string) {
    const rolePermission = await this.prisma.rolePermission.findUnique({
      where: { id },
      include,
    });
    if (!rolePermission) {
      throw new NotFoundException(`RolePermission ${id} not found`);
    }
    return rolePermission;
  }

  async update(id: string, dto: UpdateRolePermissionDto) {
    const current = await this.findOne(id);
    const roleId = dto.roleId ?? current.roleId;
    const permissionId = dto.permissionId ?? current.permissionId;

    await this.ensureRoleAndPermissionExist(roleId, permissionId);

    return this.prisma.rolePermission.update({
      where: { id },
      data: { roleId, permissionId },
      include,
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.rolePermission.delete({ where: { id } });
  }

  /** List all permissions granted to a given role. */
  async findPermissionsForRole(roleId: string) {
    const role = await this.prisma.role.findUnique({ where: { id: roleId } });
    if (!role) {
      throw new NotFoundException(`Role ${roleId} not found`);
    }
    const grants = await this.prisma.rolePermission.findMany({
      where: { roleId },
      include: { permission: true },
      orderBy: { assignedAt: 'desc' },
    });
    return grants.map((g) => g.permission);
  }

  private async ensureRoleAndPermissionExist(
    roleId: string,
    permissionId: string,
  ) {
    const [role, permission] = await Promise.all([
      this.prisma.role.findUnique({ where: { id: roleId } }),
      this.prisma.permission.findUnique({ where: { id: permissionId } }),
    ]);
    if (!role) {
      throw new NotFoundException(`Role ${roleId} not found`);
    }
    if (!permission) {
      throw new NotFoundException(`Permission ${permissionId} not found`);
    }
  }
}
