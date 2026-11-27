import { IsUUID } from 'class-validator';

export class CreateRolePolicyDto {
  @IsUUID()
  roleId: string;

  @IsUUID()
  policyId: string;
}
