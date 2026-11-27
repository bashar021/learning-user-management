import {
  IsDateString,
  IsOptional,
  IsString,
  IsUUID,
  MinLength,
} from 'class-validator';

export class CreateRefreshTokenDto {
  @IsString()
  @MinLength(16)
  token: string;

  @IsUUID()
  userId: string;

  @IsDateString()
  expiresAt: string;

  @IsOptional()
  @IsString()
  userAgent?: string;

  @IsOptional()
  @IsString()
  ipAddress?: string;
}
