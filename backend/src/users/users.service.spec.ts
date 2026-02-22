import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from './user.entity';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let service: UsersService;
  let repository: jest.Mocked<Repository<UserEntity>>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(UserEntity),
          useValue: {
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get(UsersService);
    repository = module.get(getRepositoryToken(UserEntity));
  });

  it('finds user by cognito sub', async () => {
    const user = { id: '1', cognitoSub: 'sub-1' } as unknown as UserEntity;
    repository.findOne.mockResolvedValue(user);

    const result = await service.findByCognitoSub('sub-1');

    expect(result).toBe(user);
    expect(repository.findOne.mock.calls[0][0]).toEqual({
      where: { cognitoSub: 'sub-1' },
    });
  });

  it('returns existing user when one exists', async () => {
    const existingUser = {
      id: '1',
      cognitoSub: 'sub-1',
    } as unknown as UserEntity;
    repository.findOne.mockResolvedValue(existingUser);

    const result = await service.findOrCreateFromToken({
      sub: 'sub-1',
      email: 'a@b.com',
    });

    expect(result).toBe(existingUser);
    expect(repository.create.mock.calls.length).toBe(0);
    expect(repository.save.mock.calls.length).toBe(0);
  });

  it('creates a new user when not found', async () => {
    repository.findOne.mockResolvedValue(null);

    const createdUser = {
      id: '2',
      cognitoSub: 'sub-2',
      email: 'c@d.com',
      roles: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    } as UserEntity;

    repository.create.mockReturnValue(createdUser);
    repository.save.mockResolvedValue(createdUser);

    const result = await service.findOrCreateFromToken({
      sub: 'sub-2',
      email: 'c@d.com',
    });

    expect(repository.create.mock.calls[0][0]).toEqual({
      cognitoSub: 'sub-2',
      email: 'c@d.com',
      roles: [],
    });
    expect(repository.save.mock.calls[0][0]).toBe(createdUser);
    expect(result).toBe(createdUser);
  });
});
