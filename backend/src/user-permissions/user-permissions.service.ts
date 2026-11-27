import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserPermissionDto } from './dto/create-user-permission.dto';
import { UpdateUserPermissionDto } from './dto/update-user-permission.dto';

const include = {
  user: { select: { id: true, email: true, name: true } },
  permission: { select: { id: true, name: true } },
};

@Injectable()
export class UserPermissionsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateUserPermissionDto) {
    await this.ensureUserAndPermissionExist(dto.userId, dto.permissionId);

    const existing = await this.prisma.userPermission.findUnique({
      where: {
        userId_permissionId: {
          userId: dto.userId,
          permissionId: dto.permissionId,
        },
      },
    });
    if (existing) {
      throw new ConflictException(
        'This permission is already assigned to the user',
      );
    }

    return this.prisma.userPermission.create({ data: dto, include });
  }

  findAll(userId?: string) {
    return this.prisma.userPermission.findMany({
      where: { userId },
      orderBy: { assignedAt: 'desc' },
      include,
    });
  }

  async findOne(id: string) {
    const userPermission = await this.prisma.userPermission.findUnique({
      where: { id },
      include,
    });
    if (!userPermission) {
      throw new NotFoundException(`UserPermission ${id} not found`);
    }
    return userPermission;
  }

  async update(id: string, dto: UpdateUserPermissionDto) {
    const current = await this.findOne(id);
    const userId = dto.userId ?? current.userId;
    const permissionId = dto.permissionId ?? current.permissionId;
    await this.ensureUserAndPermissionExist(userId, permissionId);

    return this.prisma.userPermission.update({
      where: { id },
      data: { userId, permissionId, effect: dto.effect },
      include,
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.userPermission.delete({ where: { id } });
  }

  private async ensureUserAndPermissionExist(
    userId: string,
    permissionId: string,
  ) {
    const [user, permission] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: userId } }),
      this.prisma.permission.findUnique({ where: { id: permissionId } }),
    ]);
    if (!user) {
      throw new NotFoundException(`User ${userId} not found`);
    }
    if (!permission) {
      throw new NotFoundException(`Permission ${permissionId} not found`);
    }
  }
}
