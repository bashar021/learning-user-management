import { IsIn, IsOptional, IsUUID } from 'class-validator';

export class CreateUserPermissionDto {
  @IsUUID()
  userId: string;

  @IsUUID()
  permissionId: string;

  // "allow" grants directly, "deny" revokes even if a role grants it
  @IsOptional()
  @IsIn(['allow', 'deny'])
  effect?: 'allow' | 'deny';
}
