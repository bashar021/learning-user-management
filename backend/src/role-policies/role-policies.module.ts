import { Module } from '@nestjs/common';
import { RolePoliciesService } from './role-policies.service';
import { RolePoliciesController } from './role-policies.controller';

@Module({
  controllers: [RolePoliciesController],
  providers: [RolePoliciesService],
})
export class RolePoliciesModule {}
