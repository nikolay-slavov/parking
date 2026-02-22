import { applyDecorators, UseGuards } from '@nestjs/common';
import { CognitoJwtAuthGuard } from './cognito-jwt-auth.guard';

export function RequireAuth() {
  return applyDecorators(UseGuards(CognitoJwtAuthGuard));
}
