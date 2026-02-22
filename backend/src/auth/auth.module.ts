import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { UsersModule } from '../users/users.module';
import { CognitoJwtAuthGuard } from './cognito-jwt-auth.guard';
import { CognitoJwtVerifierService } from './cognito-jwt-verifier.service';
import { RolesGuard } from './roles.guard';

@Module({
  imports: [ConfigModule, UsersModule],
  providers: [CognitoJwtVerifierService, CognitoJwtAuthGuard, RolesGuard],
  exports: [CognitoJwtVerifierService, CognitoJwtAuthGuard, RolesGuard],
})
export class AuthModule {}
