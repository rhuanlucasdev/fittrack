import { Test, TestingModule } from '@nestjs/testing';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';

describe('UsersController', () => {
  let controller: UsersController;

  const usersServiceMock = {
    create: vi.fn(),
    findOne: vi.fn(),
    update: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: usersServiceMock,
        },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should call UsersService.create with the received data', async () => {
      const createUserDto = {
        name: 'Usuario Teste',
        email: 'teste@fittrack.com',
        password: 'senha123456',
      };

      const expectedResult = {
        id: '4d69e537-d901-4fc7-9c14-36df8b0d8ea0',
        name: 'Usuario Teste',
        email: 'teste@fittrack.com',
      };

      usersServiceMock.create.mockResolvedValue(expectedResult);

      const result = await controller.create(createUserDto);

      expect(usersServiceMock.create).toHaveBeenCalledWith(createUserDto);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('findOne', () => {
    it('should call UsersService.findOne with the received ID', async () => {
      const userId = '4d69e537-d901-4fc7-9c14-36df8b0d8ea0';

      const expectedResult = {
        id: userId,
        name: 'Usuario Teste',
        email: 'teste@fittrack.com',
      };

      usersServiceMock.findOne.mockResolvedValue(expectedResult);

      const result = await controller.findOne(userId);

      expect(usersServiceMock.findOne).toHaveBeenCalledWith(userId);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('update', () => {
    it('should call UsersService.update with the received ID and data', async () => {
      const userId = '4d69e537-d901-4fc7-9c14-36df8b0d8ea0';

      const updateUserDto = {
        name: 'Nome Atualizado',
      };

      const expectedResult = {
        id: userId,
        name: 'Nome Atualizado',
        email: 'teste@fittrack.com',
      };

      usersServiceMock.update.mockResolvedValue(expectedResult);

      const result = await controller.update(userId, updateUserDto);

      expect(usersServiceMock.update).toHaveBeenCalledWith(
        userId,
        updateUserDto,
      );
      expect(result).toEqual(expectedResult);
    });
  });
});
