import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CognitoJwtVerifier } from 'aws-jwt-verify';
import type {
  CognitoAccessTokenPayload,
  CognitoIdTokenPayload,
} from 'aws-jwt-verify/jwt-model';

type CognitoTokenPayload = CognitoAccessTokenPayload | CognitoIdTokenPayload;

@Injectable()
export class CognitoJwtVerifierService {
  private readonly verifier: ReturnType<typeof CognitoJwtVerifier.create>;

  constructor(private readonly configService: ConfigService) {
    const userPoolId = this.configService.get<string>('COGNITO_USER_POOL_ID');
    const clientId = this.configService.get<string>('COGNITO_CLIENT_ID');
    const tokenUse =
      this.configService.get<'id' | 'access'>('COGNITO_TOKEN_USE') ?? 'access';

    if (!userPoolId) {
      throw new Error(
        'Missing required environment variable: COGNITO_USER_POOL_ID',
      );
    }

    if (!clientId) {
      throw new Error(
        'Missing required environment variable: COGNITO_CLIENT_ID',
      );
    }

    this.verifier = CognitoJwtVerifier.create({
      userPoolId,
      tokenUse,
      clientId,
    });
  }

  verify(token: string): Promise<CognitoTokenPayload> {
    return this.verifier.verify(token) as Promise<CognitoTokenPayload>;
  }
}
