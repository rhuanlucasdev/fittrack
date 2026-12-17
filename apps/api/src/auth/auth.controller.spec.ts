import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { vi } from 'vitest';

describe('AuthController', () => {
  let controller: AuthController;

  const authService = {
    login: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: authService,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should call AuthService login with the provided credentials', async () => {
    const dto: LoginDto = {
      email: 'usuario@email.com',
      password: 'senha123',
    };

    const expectedResult = {
      access_token: 'fake-token',
    };

    authService.login.mockResolvedValue(expectedResult);

    await expect(controller.login(dto)).resolves.toEqual(expectedResult);

    expect(authService.login).toHaveBeenCalledWith(dto);
  });
});
