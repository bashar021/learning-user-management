import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateActionDto } from './dto/create-action.dto';
import { UpdateActionDto } from './dto/update-action.dto';

@Injectable()
export class ActionsService {
  constructor(private readonly prisma: PrismaService) {}

  create(data: CreateActionDto) {
    return this.prisma.action.create({ data });
  }

  findAll() {
    return this.prisma.action.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async findOne(id: string) {
    const action = await this.prisma.action.findUnique({ where: { id } });
    if (!action) {
      throw new NotFoundException(`Action ${id} not found`);
    }
    return action;
  }

  async update(id: string, data: UpdateActionDto) {
    await this.findOne(id);
    return this.prisma.action.update({ where: { id }, data });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.action.delete({ where: { id } });
  }
}
