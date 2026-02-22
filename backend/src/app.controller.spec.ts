import { Request } from 'express';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserRole } from './users/user-role.enum';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(() => {
    appController = new AppController(new AppService());
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(appController.getHello()).toBe('Hello World!');
    });
  });

  describe('authenticated endpoints', () => {
    it('should return current authenticated user', () => {
      const req = {
        user: {
          userId: 'u1',
          cognitoSub: 'sub1',
          email: 'user@test.com',
          roles: [UserRole.DRIVER],
        },
      } as Request;

      expect(appController.getMe(req)).toEqual(req.user);
    });

    it('should return host confirmation payload', () => {
      expect(appController.getHostOnly()).toEqual({
        message: 'Host role confirmed',
      });
    });
  });
});
