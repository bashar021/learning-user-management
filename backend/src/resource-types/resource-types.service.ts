import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateResourceTypeDto } from './dto/create-resource-type.dto';
import { UpdateResourceTypeDto } from './dto/update-resource-type.dto';

@Injectable()
export class ResourceTypesService {
  constructor(private readonly prisma: PrismaService) {}

  create(data: CreateResourceTypeDto) {
    return this.prisma.resourceType.create({ data });
  }

  findAll() {
    return this.prisma.resourceType.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const resourceType = await this.prisma.resourceType.findUnique({
      where: { id },
    });
    if (!resourceType) {
      throw new NotFoundException(`ResourceType ${id} not found`);
    }
    return resourceType;
  }

  async update(id: string, data: UpdateResourceTypeDto) {
    await this.findOne(id);
    return this.prisma.resourceType.update({ where: { id }, data });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.resourceType.delete({ where: { id } });
  }
}
