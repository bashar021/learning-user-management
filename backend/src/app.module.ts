import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { HealthModule } from './health/health.module';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './users/users.module';
import { RolesModule } from './roles/roles.module';
import { UserRolesModule } from './user-roles/user-roles.module';
import { AuditLogsModule } from './audit-logs/audit-logs.module';
import { PermissionsModule } from './permissions/permissions.module';
import { RolePermissionsModule } from './role-permissions/role-permissions.module';
import { PoliciesModule } from './policies/policies.module';
import { RolePoliciesModule } from './role-policies/role-policies.module';
import { RefreshTokensModule } from './refresh-tokens/refresh-tokens.module';
import { ResourceTypesModule } from './resource-types/resource-types.module';
import { ActionsModule } from './actions/actions.module';
import { UserAttributesModule } from './user-attributes/user-attributes.module';
import { UserPermissionsModule } from './user-permissions/user-permissions.module';
import { UserPoliciesModule } from './user-policies/user-policies.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    PrismaModule,
    HealthModule,
    UsersModule,
    RolesModule,
    UserRolesModule,
    AuditLogsModule,
    PermissionsModule,
    RolePermissionsModule,
    PoliciesModule,
    RolePoliciesModule,
    RefreshTokensModule,
    ResourceTypesModule,
    ActionsModule,
    UserAttributesModule,
    UserPermissionsModule,
    UserPoliciesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
