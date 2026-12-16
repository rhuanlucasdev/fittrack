import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import * as argon2 from 'argon2';
import { Prisma } from '../../generated/prisma/client.js';
import { UpdateUserDto } from './dto/update-user.dto.js';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createUserDto: CreateUserDto) {
    const { name, email, password, dateOfBirth } = createUserDto;

    const normalizedEmail = email.trim().toLowerCase();

    const passwordHash = await argon2.hash(password);

    try {
      return await this.prisma.user.create({
        data: {
          name,
          email: normalizedEmail,
          passwordHash,
          dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
        },
        select: {
          id: true,
          name: true,
          email: true,
          dateOfBirth: true,
          createdAt: true,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Este e-mail ja esta cadastrado.');
      }

      throw error;
    }
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        dateOfBirth: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException('Usuario nao encontrado.');
    }

    return user;
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    const data = {
      ...updateUserDto,
      ...(updateUserDto.dateOfBirth !== undefined && {
        dateOfBirth: new Date(updateUserDto.dateOfBirth),
      }),
    };

    try {
      return await this.prisma.user.update({
        where: { id },
        data,
        select: {
          id: true,
          name: true,
          email: true,
          dateOfBirth: true,
          createdAt: true,
          updatedAt: true,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Este e-mail ja esta cadastrado');
      }

      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException('Usuario nao encontrado.');
      }

      throw error;
    }
  }
}
