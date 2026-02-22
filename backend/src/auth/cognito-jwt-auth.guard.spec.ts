import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { CognitoJwtAuthGuard } from './cognito-jwt-auth.guard';
import { CognitoJwtVerifierService } from './cognito-jwt-verifier.service';
import { UsersService } from '../users/users.service';
import { UserRole } from '../users/user-role.enum';
import { AuthenticatedUser } from './authenticated-user.interface';

type GuardRequest = {
  headers: Record<string, string | undefined>;
  user?: AuthenticatedUser;
};

describe('CognitoJwtAuthGuard', () => {
  let verifierService: jest.Mocked<CognitoJwtVerifierService>;
  let usersService: jest.Mocked<UsersService>;
  let guard: CognitoJwtAuthGuard;

  beforeEach(() => {
    verifierService = {
      verify: jest.fn(),
    } as unknown as jest.Mocked<CognitoJwtVerifierService>;

    usersService = {
      findOrCreateFromToken: jest.fn(),
    } as unknown as jest.Mocked<UsersService>;

    guard = new CognitoJwtAuthGuard(verifierService, usersService);
  });

  function createContext(headers: Record<string, string | undefined>): {
    context: ExecutionContext;
    request: GuardRequest;
  } {
    const request: GuardRequest = { headers };

    const context = {
      switchToHttp: () => ({
        getRequest: () => request,
      }),
    } as ExecutionContext;

    return { context, request };
  }

  it('throws when authorization header is missing', async () => {
    const { context } = createContext({});

    await expect(guard.canActivate(context)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('throws when authorization header is malformed', async () => {
    const { context } = createContext({ authorization: 'InvalidHeader' });

    await expect(guard.canActivate(context)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('throws when token is invalid', async () => {
    verifierService.verify.mockRejectedValue(new Error('invalid'));

    const { context } = createContext({ authorization: 'Bearer bad-token' });

    await expect(guard.canActivate(context)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('attaches user on successful validation', async () => {
    verifierService.verify.mockResolvedValue({
      sub: 'sub-123',
      email: 'user@test.com',
    } as never);
    usersService.findOrCreateFromToken.mockResolvedValue({
      id: 'db-user-id',
      cognitoSub: 'sub-123',
      email: 'user@test.com',
      roles: [UserRole.DRIVER],
    } as never);

    const { context, request } = createContext({
      authorization: 'Bearer valid-token',
    });

    await expect(guard.canActivate(context)).resolves.toBe(true);

    expect(request.user).toEqual({
      userId: 'db-user-id',
      cognitoSub: 'sub-123',
      email: 'user@test.com',
      roles: [UserRole.DRIVER],
    });
  });
});
