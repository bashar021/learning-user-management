import { IsUUID } from 'class-validator';

export class CreateUserPolicyDto {
  @IsUUID()
  userId: string;

  @IsUUID()
  policyId: string;
}
