import { PartialType } from '@nestjs/mapped-types';
import { CreateUserPolicyDto } from './create-user-policy.dto';

export class UpdateUserPolicyDto extends PartialType(CreateUserPolicyDto) {}
