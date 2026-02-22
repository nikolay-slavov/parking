import { ConfigService } from '@nestjs/config';
import { CognitoJwtVerifierService } from './cognito-jwt-verifier.service';

let createMock: jest.Mock;
let verifyMock: jest.Mock;

jest.mock('aws-jwt-verify', () => ({
  CognitoJwtVerifier: {
    create: (...args: unknown[]): unknown => createMock(...args) as unknown,
  },
}));

describe('CognitoJwtVerifierService', () => {
  beforeEach(() => {
    verifyMock = jest.fn();
    createMock = jest.fn(() => ({ verify: verifyMock }));
  });

  it('creates verifier with expected config', () => {
    const configService = {
      get: jest.fn((key: string) => {
        if (key === 'COGNITO_USER_POOL_ID') return 'pool-id';
        if (key === 'COGNITO_CLIENT_ID') return 'client-id';
        return undefined;
      }),
    } as unknown as ConfigService;

    new CognitoJwtVerifierService(configService);

    expect(createMock).toHaveBeenCalledWith({
      userPoolId: 'pool-id',
      tokenUse: 'access',
      clientId: 'client-id',
    });
  });

  it('throws when required env vars are missing', () => {
    const configService = {
      get: jest.fn(() => undefined),
    } as unknown as ConfigService;

    expect(() => new CognitoJwtVerifierService(configService)).toThrow(
      'Missing required environment variable: COGNITO_USER_POOL_ID',
    );
  });

  it('verifies token using aws verifier', async () => {
    const configService = {
      get: jest.fn((key: string) => {
        if (key === 'COGNITO_USER_POOL_ID') return 'pool-id';
        if (key === 'COGNITO_CLIENT_ID') return 'client-id';
        if (key === 'COGNITO_TOKEN_USE') return 'id';
        return undefined;
      }),
    } as unknown as ConfigService;

    verifyMock.mockResolvedValue({ sub: 'abc' });

    const service = new CognitoJwtVerifierService(configService);

    await expect(service.verify('token-1')).resolves.toEqual({ sub: 'abc' });
    expect(verifyMock).toHaveBeenCalledWith('token-1');
  });
});
