import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserPolicyDto } from './dto/create-user-policy.dto';
import { UpdateUserPolicyDto } from './dto/update-user-policy.dto';

const include = {
  user: { select: { id: true, email: true, name: true } },
  policy: { select: { id: true, name: true, effect: true } },
};

@Injectable()
export class UserPoliciesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateUserPolicyDto) {
    await this.ensureUserAndPolicyExist(dto.userId, dto.policyId);

    const existing = await this.prisma.userPolicy.findUnique({
      where: {
        userId_policyId: { userId: dto.userId, policyId: dto.policyId },
      },
    });
    if (existing) {
      throw new ConflictException('This policy is already attached to the user');
    }

    return this.prisma.userPolicy.create({ data: dto, include });
  }

  findAll(userId?: string) {
    return this.prisma.userPolicy.findMany({
      where: { userId },
      orderBy: { assignedAt: 'desc' },
      include,
    });
  }

  async findOne(id: string) {
    const userPolicy = await this.prisma.userPolicy.findUnique({
      where: { id },
      include,
    });
    if (!userPolicy) {
      throw new NotFoundException(`UserPolicy ${id} not found`);
    }
    return userPolicy;
  }

  async update(id: string, dto: UpdateUserPolicyDto) {
    const current = await this.findOne(id);
    const userId = dto.userId ?? current.userId;
    const policyId = dto.policyId ?? current.policyId;
    await this.ensureUserAndPolicyExist(userId, policyId);

    return this.prisma.userPolicy.update({
      where: { id },
      data: { userId, policyId },
      include,
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.userPolicy.delete({ where: { id } });
  }

  private async ensureUserAndPolicyExist(userId: string, policyId: string) {
    const [user, policy] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: userId } }),
      this.prisma.policy.findUnique({ where: { id: policyId } }),
    ]);
    if (!user) {
      throw new NotFoundException(`User ${userId} not found`);
    }
    if (!policy) {
      throw new NotFoundException(`Policy ${policyId} not found`);
    }
  }
}
