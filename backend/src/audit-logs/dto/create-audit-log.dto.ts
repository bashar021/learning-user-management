import { IsObject, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateAuditLogDto {
  @IsString()
  @MinLength(1)
  action: string;

  @IsOptional()
  @IsString()
  entityType?: string;

  @IsOptional()
  @IsString()
  entityId?: string;

  @IsOptional()
  @IsString()
  userId?: string;

  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;
}
