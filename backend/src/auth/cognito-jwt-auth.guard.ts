import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { CognitoJwtVerifierService } from './cognito-jwt-verifier.service';
import { UsersService } from '../users/users.service';
import { AuthenticatedUser } from './authenticated-user.interface';

type CognitoPayload = {
  sub: string;
  email?: string;
};

@Injectable()
export class CognitoJwtAuthGuard implements CanActivate {
  constructor(
    private readonly cognitoJwtVerifierService: CognitoJwtVerifierService,
    private readonly usersService: UsersService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<{
      headers: Record<string, string | undefined>;
      user?: AuthenticatedUser;
    }>();

    const authorizationHeader = request.headers.authorization;
    const token = this.extractBearerToken(authorizationHeader);

    let payload: CognitoPayload;
    try {
      payload = (await this.cognitoJwtVerifierService.verify(
        token,
      )) as CognitoPayload;
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }

    if (!payload.sub) {
      throw new UnauthorizedException('Token is missing subject');
    }

    const localUser = await this.usersService.findOrCreateFromToken({
      sub: payload.sub,
      email: payload.email,
    });

    request.user = {
      userId: localUser.id,
      cognitoSub: localUser.cognitoSub,
      email: localUser.email,
      roles: localUser.roles,
    };

    return true;
  }

  private extractBearerToken(authorizationHeader?: string): string {
    if (!authorizationHeader) {
      throw new UnauthorizedException('Missing Authorization header');
    }

    const [scheme, token] = authorizationHeader.split(' ');

    if (scheme !== 'Bearer' || !token) {
      throw new UnauthorizedException('Malformed Authorization header');
    }

    return token;
  }
}
