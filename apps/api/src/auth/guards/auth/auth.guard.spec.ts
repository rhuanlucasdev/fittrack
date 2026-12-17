import { Test, TestingModule } from '@nestjs/testing';
import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { AuthGuard } from './auth.guard.js';
import { vi } from 'vitest';

describe('AuthGuard', () => {
  let guard: AuthGuard;

  const jwtService = {
    verifyAsync: vi.fn(),
  };

  const prismaService = {
    user: {
      findUnique: vi.fn(),
    },
  };

  const createContext = (authorization?: string) => {
    const request: {
      headers: {
        authorization: string | undefined;
      };
      user?: {
        id: string;
        email: string;
      };
    } = {
      headers: {
        authorization,
      },
    };

    const context = {
      switchToHttp: () => ({
        getRequest: () => request,
      }),
    } as ExecutionContext;

    return { context, request };
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthGuard,
        {
          provide: JwtService,
          useValue: jwtService,
        },
        {
          provide: PrismaService,
          useValue: prismaService,
        },
      ],
    }).compile();

    guard = module.get<AuthGuard>(AuthGuard);
  });

  it('should be defined', () => {
    expect(guard).toBeDefined();
  });

  it('should reject requests without a token', async () => {
    const { context } = createContext();

    await expect(guard.canActivate(context)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('should reject requests with an invalid authorization format', async () => {
    const { context } = createContext('Basic abc123');

    await expect(guard.canActivate(context)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('should reject invalid tokens', async () => {
    const { context } = createContext('Bearer invalid-token');

    jwtService.verifyAsync.mockRejectedValue(new Error('Invalid token'));

    await expect(guard.canActivate(context)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('should allow active users and attach the user to the request', async () => {
    const { context, request } = createContext('Bearer valid-token');

    jwtService.verifyAsync.mockResolvedValue({
      sub: 'user-123',
      email: 'usuario@email.com',
    });

    prismaService.user.findUnique.mockResolvedValue({
      id: 'user-123',
      email: 'usuario@email.com',
      deactivatedAt: null,
    });

    await expect(guard.canActivate(context)).resolves.toBe(true);

    expect(prismaService.user.findUnique).toHaveBeenCalledWith({
      where: {
        id: 'user-123',
      },
      select: {
        id: true,
        email: true,
        deactivatedAt: true,
      },
    });

    expect(request.user).toEqual({
      id: 'user-123',
      email: 'usuario@email.com',
    });
  });

  it('should reject deactivated users', async () => {
    const { context } = createContext('Bearer valid-token');

    jwtService.verifyAsync.mockResolvedValue({
      sub: 'user-123',
      email: 'usuario@email.com',
    });

    prismaService.user.findUnique.mockResolvedValue({
      id: 'user-123',
      email: 'usuario@email.com',
      deactivatedAt: new Date(),
    });

    await expect(guard.canActivate(context)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('should reject users that do not exist', async () => {
    const { context } = createContext('Bearer valid-token');

    jwtService.verifyAsync.mockResolvedValue({
      sub: 'user-123',
      email: 'usuario@email.com',
    });

    prismaService.user.findUnique.mockResolvedValue(null);

    await expect(guard.canActivate(context)).rejects.toThrow(
      UnauthorizedException,
    );
  });
});
