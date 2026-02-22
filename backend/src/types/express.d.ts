import type { AuthenticatedUser } from '../auth/authenticated-user.interface';

declare module 'express-serve-static-core' {
  interface Request {
    user?: AuthenticatedUser;
  }
}
