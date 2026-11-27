import { IsString, IsUUID, MinLength } from 'class-validator';

export class CreateUserAttributeDto {
  @IsUUID()
  userId: string;

  @IsString()
  @MinLength(1)
  key: string;

  @IsString()
  value: string;
}
