import { Module } from '@nestjs/common';
import { UserAttributesService } from './user-attributes.service';
import { UserAttributesController } from './user-attributes.controller';

@Module({
  controllers: [UserAttributesController],
  providers: [UserAttributesService],
  exports: [UserAttributesService],
})
export class UserAttributesModule {}
