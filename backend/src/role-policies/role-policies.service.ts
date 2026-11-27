import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRolePolicyDto } from './dto/create-role-policy.dto';
import { UpdateRolePolicyDto } from './dto/update-role-policy.dto';

const include = {
  role: { select: { id: true, name: true, description: true } },
  policy: { select: { id: true, name: true, effect: true } },
};

@Injectable()
export class RolePoliciesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateRolePolicyDto) {
    await this.ensureRoleAndPolicyExist(dto.roleId, dto.policyId);

    const existing = await this.prisma.rolePolicy.findUnique({
      where: {
        roleId_policyId: { roleId: dto.roleId, policyId: dto.policyId },
      },
    });
    if (existing) {
      throw new ConflictException('This policy is already attached to the role');
    }

    return this.prisma.rolePolicy.create({ data: dto, include });
  }

  findAll() {
    return this.prisma.rolePolicy.findMany({
      orderBy: { assignedAt: 'desc' },
      include,
    });
  }

  async findOne(id: string) {
    const rolePolicy = await this.prisma.rolePolicy.findUnique({
      where: { id },
      include,
    });
    if (!rolePolicy) {
      throw new NotFoundException(`RolePolicy ${id} not found`);
    }
    return rolePolicy;
  }

  async update(id: string, dto: UpdateRolePolicyDto) {
    const current = await this.findOne(id);
    const roleId = dto.roleId ?? current.roleId;
    const policyId = dto.policyId ?? current.policyId;

    await this.ensureRoleAndPolicyExist(roleId, policyId);

    return this.prisma.rolePolicy.update({
      where: { id },
      data: { roleId, policyId },
      include,
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.rolePolicy.delete({ where: { id } });
  }

  /** List all policies attached to a given role. */
  async findPoliciesForRole(roleId: string) {
    const role = await this.prisma.role.findUnique({ where: { id: roleId } });
    if (!role) {
      throw new NotFoundException(`Role ${roleId} not found`);
    }
    const attachments = await this.prisma.rolePolicy.findMany({
      where: { roleId },
      include: { policy: true },
      orderBy: { assignedAt: 'desc' },
    });
    return attachments.map((a) => a.policy);
  }

  private async ensureRoleAndPolicyExist(roleId: string, policyId: string) {
    const [role, policy] = await Promise.all([
      this.prisma.role.findUnique({ where: { id: roleId } }),
      this.prisma.policy.findUnique({ where: { id: policyId } }),
    ]);
    if (!role) {
      throw new NotFoundException(`Role ${roleId} not found`);
    }
    if (!policy) {
      throw new NotFoundException(`Policy ${policyId} not found`);
    }
  }
}
