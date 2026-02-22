import { UserRole } from '../users/user-role.enum';

export interface AuthenticatedUser {
  userId: string;
  cognitoSub: string;
  email: string | null;
  roles: UserRole[];
}
