import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserRoleDto } from './dto/create-user-role.dto';
import { UpdateUserRoleDto } from './dto/update-user-role.dto';

const include = {
  user: { select: { id: true, email: true, name: true } },
  role: { select: { id: true, name: true, description: true } },
};

@Injectable()
export class UserRolesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateUserRoleDto) {
    await this.ensureUserAndRoleExist(dto.userId, dto.roleId);

    const existing = await this.prisma.userRole.findUnique({
      where: { userId_roleId: { userId: dto.userId, roleId: dto.roleId } },
    });
    if (existing) {
      throw new ConflictException('This role is already assigned to the user');
    }

    return this.prisma.userRole.create({ data: dto, include });
  }

  findAll() {
    return this.prisma.userRole.findMany({
      orderBy: { assignedAt: 'desc' },
      include,
    });
  }

  async findOne(id: string) {
    const userRole = await this.prisma.userRole.findUnique({
      where: { id },
      include,
    });
    if (!userRole) {
      throw new NotFoundException(`UserRole ${id} not found`);
    }
    return userRole;
  }

  async update(id: string, dto: UpdateUserRoleDto) {
    const current = await this.findOne(id);
    const userId = dto.userId ?? current.userId;
    const roleId = dto.roleId ?? current.roleId;

    await this.ensureUserAndRoleExist(userId, roleId);

    return this.prisma.userRole.update({
      where: { id },
      data: { userId, roleId },
      include,
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.userRole.delete({ where: { id } });
  }

  /** List all roles assigned to a given user. */
  async findRolesForUser(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException(`User ${userId} not found`);
    }
    const assignments = await this.prisma.userRole.findMany({
      where: { userId },
      include: { role: true },
      orderBy: { assignedAt: 'desc' },
    });
    return assignments.map((a) => a.role);
  }

  private async ensureUserAndRoleExist(userId: string, roleId: string) {
    const [user, role] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: userId } }),
      this.prisma.role.findUnique({ where: { id: roleId } }),
    ]);
    if (!user) {
      throw new NotFoundException(`User ${userId} not found`);
    }
    if (!role) {
      throw new NotFoundException(`Role ${roleId} not found`);
    }
  }
}
