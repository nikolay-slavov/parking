import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from './user.entity';

type CreateUserFromTokenInput = {
  sub: string;
  email?: string;
};

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly usersRepository: Repository<UserEntity>,
  ) {}

  findByCognitoSub(sub: string): Promise<UserEntity | null> {
    return this.usersRepository.findOne({ where: { cognitoSub: sub } });
  }

  async findOrCreateFromToken(
    input: CreateUserFromTokenInput,
  ): Promise<UserEntity> {
    const existingUser = await this.findByCognitoSub(input.sub);
    if (existingUser) {
      return existingUser;
    }

    const createdUser = this.usersRepository.create({
      cognitoSub: input.sub,
      email: input.email ?? null,
      roles: [],
    });

    return this.usersRepository.save(createdUser);
  }
}
