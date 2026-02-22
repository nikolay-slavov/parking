import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard';
import { UserRole } from '../users/user-role.enum';

describe('RolesGuard', () => {
  let reflector: jest.Mocked<Reflector>;
  let guard: RolesGuard;

  beforeEach(() => {
    reflector = {
      getAllAndOverride: jest.fn(),
    } as unknown as jest.Mocked<Reflector>;

    guard = new RolesGuard(reflector);
  });

  function createContext(user?: { roles: UserRole[] }): ExecutionContext {
    return {
      getHandler: jest.fn(),
      getClass: jest.fn(),
      switchToHttp: () => ({
        getRequest: () => ({ user }),
      }),
    } as unknown as ExecutionContext;
  }

  it('allows access when no roles metadata exists', () => {
    reflector.getAllAndOverride.mockReturnValue(undefined);

    expect(guard.canActivate(createContext())).toBe(true);
  });

  it('allows access when user has at least one required role', () => {
    reflector.getAllAndOverride.mockReturnValue([UserRole.HOST]);

    expect(
      guard.canActivate(
        createContext({ roles: [UserRole.HOST, UserRole.DRIVER] }),
      ),
    ).toBe(true);
  });

  it('throws forbidden when user lacks required role', () => {
    reflector.getAllAndOverride.mockReturnValue([UserRole.HOST]);

    expect(() =>
      guard.canActivate(createContext({ roles: [UserRole.DRIVER] })),
    ).toThrow(ForbiddenException);
  });
});
