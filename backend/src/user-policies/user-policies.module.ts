import { Module } from '@nestjs/common';
import { UserPoliciesService } from './user-policies.service';
import { UserPoliciesController } from './user-policies.controller';

@Module({
  controllers: [UserPoliciesController],
  providers: [UserPoliciesService],
  exports: [UserPoliciesService],
})
export class UserPoliciesModule {}
