import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { CognitoJwtAuthGuard } from '../src/auth/cognito-jwt-auth.guard';
import { CognitoJwtVerifierService } from '../src/auth/cognito-jwt-verifier.service';
import { RolesGuard } from '../src/auth/roles.guard';
import { UsersService } from '../src/users/users.service';
import { UserRole } from '../src/users/user-role.enum';

describe('Auth and role behavior (e2e-style)', () => {
  function createExecutionContext(authorization?: string): {
    context: ExecutionContext;
    request: { headers: Record<string, string | undefined>; user?: unknown };
  } {
    const request: {
      headers: Record<string, string | undefined>;
      user?: unknown;
    } = {
      headers: {
        authorization,
      },
    };

    const context = {
      switchToHttp: () => ({
        getRequest: () => request,
      }),
      getHandler: () => ({}),
      getClass: () => ({}),
    } as unknown as ExecutionContext;

    return { context, request };
  }

  it('returns unauthorized when token is missing', async () => {
    const verifierService = {
      verify: jest.fn(),
    } as unknown as CognitoJwtVerifierService;
    const usersService = {
      findOrCreateFromToken: jest.fn(),
    } as unknown as UsersService;
    const guard = new CognitoJwtAuthGuard(verifierService, usersService);

    const { context } = createExecutionContext();

    await expect(guard.canActivate(context)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('attaches user for valid token and allows host role', async () => {
    const verifierService = {
      verify: jest
        .fn()
        .mockResolvedValue({ sub: 'host-sub', email: 'host@test.com' }),
    } as unknown as CognitoJwtVerifierService;
    const usersService = {
      findOrCreateFromToken: jest.fn().mockResolvedValue({
        id: 'host-id',
        cognitoSub: 'host-sub',
        email: 'host@test.com',
        roles: [UserRole.HOST],
      }),
    } as unknown as UsersService;
    const authGuard = new CognitoJwtAuthGuard(verifierService, usersService);

    const reflector = {
      getAllAndOverride: jest.fn().mockReturnValue([UserRole.HOST]),
    } as unknown as Reflector;
    const rolesGuard = new RolesGuard(reflector);

    const { context, request } = createExecutionContext(
      'Bearer valid-host-token',
    );

    await expect(authGuard.canActivate(context)).resolves.toBe(true);
    expect(rolesGuard.canActivate(context)).toBe(true);
    expect(request.user).toEqual({
      userId: 'host-id',
      cognitoSub: 'host-sub',
      email: 'host@test.com',
      roles: [UserRole.HOST],
    });
  });

  it('denies access for non-host role', () => {
    const reflector = {
      getAllAndOverride: jest.fn().mockReturnValue([UserRole.HOST]),
    } as unknown as Reflector;
    const rolesGuard = new RolesGuard(reflector);
    const { context, request } = createExecutionContext(
      'Bearer valid-driver-token',
    );

    request.user = {
      userId: 'driver-id',
      cognitoSub: 'driver-sub',
      email: 'driver@test.com',
      roles: [UserRole.DRIVER],
    };

    expect(() => rolesGuard.canActivate(context)).toThrow(
      'Insufficient permissions',
    );
  });
});
