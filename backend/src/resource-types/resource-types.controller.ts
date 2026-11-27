import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ResourceTypesService } from './resource-types.service';
import { CreateResourceTypeDto } from './dto/create-resource-type.dto';
import { UpdateResourceTypeDto } from './dto/update-resource-type.dto';

@Controller('resource-types')
export class ResourceTypesController {
  constructor(private readonly resourceTypesService: ResourceTypesService) {}

  @Post()
  create(@Body() createResourceTypeDto: CreateResourceTypeDto) {
    return this.resourceTypesService.create(createResourceTypeDto);
  }

  @Get()
  findAll() {
    return this.resourceTypesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.resourceTypesService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateResourceTypeDto: UpdateResourceTypeDto,
  ) {
    return this.resourceTypesService.update(id, updateResourceTypeDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.resourceTypesService.remove(id);
  }
}
