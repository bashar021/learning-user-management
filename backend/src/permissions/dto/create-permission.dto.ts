import { IsOptional, IsString, IsUUID, MinLength } from 'class-validator';

export class CreatePermissionDto {
  @IsString()
  @MinLength(2)
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  // Optional structured form: permission = (resourceType, action)
  @IsOptional()
  @IsUUID()
  resourceTypeId?: string;

  @IsOptional()
  @IsUUID()
  actionId?: string;
}
