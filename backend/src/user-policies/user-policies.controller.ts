import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { UserPoliciesService } from './user-policies.service';
import { CreateUserPolicyDto } from './dto/create-user-policy.dto';
import { UpdateUserPolicyDto } from './dto/update-user-policy.dto';

@Controller('user-policies')
export class UserPoliciesController {
  constructor(private readonly userPoliciesService: UserPoliciesService) {}

  @Post()
  create(@Body() createUserPolicyDto: CreateUserPolicyDto) {
    return this.userPoliciesService.create(createUserPolicyDto);
  }

  @Get()
  findAll(@Query('userId') userId?: string) {
    return this.userPoliciesService.findAll(userId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.userPoliciesService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateUserPolicyDto: UpdateUserPolicyDto,
  ) {
    return this.userPoliciesService.update(id, updateUserPolicyDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.userPoliciesService.remove(id);
  }
}
