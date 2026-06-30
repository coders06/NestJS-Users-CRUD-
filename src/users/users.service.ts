import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import * as bcrypt from 'bcrypt';

import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async create(
    createUserDto: CreateUserDto,
  ) {
    const hashedPassword =
      await bcrypt.hash(
        createUserDto.password,
        10,
      );

    const user =
      this.usersRepository.create({
        ...createUserDto,
        password: hashedPassword,
      });

    return await this.usersRepository.save(
      user,
    );
  }

  async findAll() {
    return await this.usersRepository.find({
      order: {
        id: 'DESC',
      },
    });
  }

  async findOne(id: number) {
    const user =
      await this.usersRepository.findOne({
        where: { id },
      });

    if (!user) {
      throw new NotFoundException(
        'User not found',
      );
    }

    return user;
  }

  async update(
    id: number,
    updateUserDto: UpdateUserDto,
  ) {
    const user =
      await this.findOne(id);

    if (updateUserDto.password) {
      updateUserDto.password =
        await bcrypt.hash(
          updateUserDto.password,
          10,
        );
    }

    Object.assign(
      user,
      updateUserDto,
    );

    return await this.usersRepository.save(
      user,
    );
  }

  async remove(id: number) {
    const user =
      await this.findOne(id);

    await this.usersRepository.remove(
      user,
    );

    return {
      message:
        'User deleted successfully',
    };
  }
}