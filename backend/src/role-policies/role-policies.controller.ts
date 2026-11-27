import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { RolePoliciesService } from './role-policies.service';
import { CreateRolePolicyDto } from './dto/create-role-policy.dto';
import { UpdateRolePolicyDto } from './dto/update-role-policy.dto';

@Controller('role-policies')
export class RolePoliciesController {
  constructor(private readonly rolePoliciesService: RolePoliciesService) {}

  @Post()
  create(@Body() createRolePolicyDto: CreateRolePolicyDto) {
    return this.rolePoliciesService.create(createRolePolicyDto);
  }

  @Get()
  findAll() {
    return this.rolePoliciesService.findAll();
  }

  // Convenience endpoint: all policies for a given role
  @Get('role/:roleId')
  findPoliciesForRole(@Param('roleId') roleId: string) {
    return this.rolePoliciesService.findPoliciesForRole(roleId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.rolePoliciesService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateRolePolicyDto: UpdateRolePolicyDto,
  ) {
    return this.rolePoliciesService.update(id, updateRolePolicyDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.rolePoliciesService.remove(id);
  }
}
