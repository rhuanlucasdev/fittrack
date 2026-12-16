import { Test, TestingModule } from '@nestjs/testing';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import * as argon2 from 'argon2';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { UsersService } from './users.service.js';

describe('UsersService', () => {
  let service: UsersService;

  const prismaMock = {
    user: {
      create: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
    },
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a user and hash the password', async () => {
      const createUserDto = {
        name: 'Usuario Teste',
        email: 'TESTE@FITTRACK.COM',
        password: 'senha123456',
        dateOfBirth: '2001-05-20',
      };

      const createdUser = {
        id: '4d69e537-d901-4fc7-9c14-36df8b0d8ea0',
        name: 'Usuario Teste',
        email: 'teste@fittrack.com',
        dateOfBirth: new Date('2001-05-20'),
        createdAt: new Date(),
      };

      prismaMock.user.create.mockResolvedValue(createdUser);

      const result = await service.create(createUserDto);

      const databaseData = prismaMock.user.create.mock.calls[0][0].data;

      expect(databaseData.email).toBe('teste@fittrack.com');
      expect(databaseData.passwordHash).not.toBe(createUserDto.password);
      expect(
        await argon2.verify(databaseData.passwordHash, createUserDto.password),
      ).toBe(true);

      expect(result).toEqual(createdUser);
      expect(result).not.toHaveProperty('passwordHash');
    });

    it('should return conflict when email already exists', async () => {
      const createUserDto = {
        name: 'Usuario Teste',
        email: 'teste@fittrack.com',
        password: 'senha123456',
      };

      prismaMock.user.create.mockRejectedValue(
        new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
          code: 'P2002',
          clientVersion: '7.10.1',
        }),
      );

      await expect(service.create(createUserDto)).rejects.toThrow(
        'Este e-mail ja esta cadastrado.',
      );
    });
  });

  describe('findOne', () => {
    it('should return a user when found', async () => {
      const user = {
        id: '4d69e537-d901-4fc7-9c14-36df8b0d8ea0',
        name: 'Usuario Teste',
        email: 'teste@fittrack.com',
        dateOfBirth: new Date('2001-05-20'),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      prismaMock.user.findUnique.mockResolvedValue(user);

      const result = await service.findOne(user.id);

      expect(result).toEqual(user);
      expect(prismaMock.user.findUnique).toHaveBeenCalledWith({
        where: { id: user.id },
        select: expect.any(Object),
      });
    });

    it('should throw not found when user does not exist', async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);

      await expect(
        service.findOne('00000000-0000-4000-8000-000000000000'),
      ).rejects.toThrow('Usuario nao encontrado.');
    });
  });

  describe('update', () => {
    it('should update user data', async () => {
      const userId = '4d69e537-d901-4fc7-9c14-36df8b0d8ea0';

      const updatedUser = {
        id: userId,
        name: 'Nome Atualizado',
        email: 'teste@fittrack.com',
        dateOfBirth: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      prismaMock.user.update.mockResolvedValue(updatedUser);

      const result = await service.update(userId, {
        name: 'Nome Atualizado',
      });

      expect(result).toEqual(updatedUser);
      expect(prismaMock.user.update).toHaveBeenCalledWith({
        where: { id: userId },
        data: { name: 'Nome Atualizado' },
        select: expect.any(Object),
      });
    });

    it('should throw not found when user does not exist', async () => {
      prismaMock.user.update.mockRejectedValue(
        new Prisma.PrismaClientKnownRequestError('Record not found', {
          code: 'P2025',
          clientVersion: '7.10.1',
        }),
      );

      await expect(
        service.update('00000000-0000-4000-8000-000000000000', {
          name: 'Nome Atualizado',
        }),
      ).rejects.toThrow('Usuario nao encontrado.');
    });
  });
});
