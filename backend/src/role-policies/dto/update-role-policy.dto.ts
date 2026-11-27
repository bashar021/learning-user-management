import { PartialType } from '@nestjs/mapped-types';
import { CreateRolePolicyDto } from './create-role-policy.dto';

export class UpdateRolePolicyDto extends PartialType(CreateRolePolicyDto) {}
