import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import * as argon2 from 'argon2';
import { vi } from 'vitest';

describe('AuthService', () => {
  let service: AuthService;

  const prisma = {
    user: {
      findUnique: vi.fn(),
    },
  };

  const jwtService = {
    signAsync: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: PrismaService,
          useValue: prisma,
        },
        {
          provide: JwtService,
          useValue: jwtService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should login with valid credentials', async () => {
    const passwordHash = await argon2.hash('senha123');

    const user = {
      id: 'user-123',
      name: 'Usuario Teste',
      email: 'usuario@email.com',
      passwordHash,
      dateOfBirth: null,
      createdAt: new Date(),
      deactivatedAt: null,
    };

    const dto: LoginDto = {
      email: ' USUARIO@EMAIL.COM ',
      password: 'senha123',
    };

    prisma.user.findUnique.mockResolvedValue(user);
    jwtService.signAsync.mockResolvedValue('fake-token');

    const result = await service.login(dto);

    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { email: 'usuario@email.com' },
    });

    expect(jwtService.signAsync).toHaveBeenCalledWith({
      sub: user.id,
      email: user.email,
    });

    expect(result.access_token).toBe('fake-token');
    expect(result.user.email).toBe(user.email);
    expect(result.user).not.toHaveProperty('passwordHash');
  });

  it('should reject when the user does not exist', async () => {
    prisma.user.findUnique.mockResolvedValue(null);

    await expect(
      service.login({
        email: 'inexistente@email.com',
        password: 'senha123',
      }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('should reject when the password is incorrect', async () => {
    const passwordHash = await argon2.hash('senha123');

    prisma.user.findUnique.mockResolvedValue({
      id: 'user-123',
      name: 'Usuario Teste',
      email: 'usuario@email.com',
      passwordHash,
      dateOfBirth: null,
      createdAt: new Date(),
      deactivatedAt: null,
    });

    await expect(
      service.login({
        email: 'usuario@email.com',
        password: 'senhaerrada',
      }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('should reject deactivated users', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 'user-123',
      name: 'Usuario Teste',
      email: 'usuario@email.com',
      passwordHash: await argon2.hash('senha123'),
      dateOfBirth: null,
      createdAt: new Date(),
      deactivatedAt: new Date(),
    });

    await expect(
      service.login({
        email: 'usuario@email.com',
        password: 'senha123',
      }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('should reject users without a password', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 'user-123',
      name: 'Usuario Google',
      email: 'google@email.com',
      passwordHash: null,
      dateOfBirth: null,
      createdAt: new Date(),
      deactivatedAt: null,
    });

    await expect(
      service.login({
        email: 'google@email.com',
        password: 'senha123',
      }),
    ).rejects.toThrow(UnauthorizedException);
  });
});
