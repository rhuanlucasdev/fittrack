import { Test, TestingModule } from '@nestjs/testing';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ExercisesServices } from './exercises.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('ExercisesServices', () => {
  let service: ExercisesServices;

  const prismaMock = {
    exercise: {
      create: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
      count: vi.fn(),
      update: vi.fn(),
    },
    muscle: {
      findMany: vi.fn(),
    },
    equipment: {
      findMany: vi.fn(),
    },
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ExercisesServices,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    }).compile();

    service = module.get<ExercisesServices>(ExercisesServices);
  });

  describe('create', () => {
    it('deve criar um exercicio com sucesso', async () => {
      const userId = 'user-123';

      const dto = {
        name: 'Supino reto',
        description: 'Exercicio para peitoral.',
        type: 'WEIGHT_REPS' as const,
        muscles: [
          {
            muscleId: 'muscle-123',
            role: 'PRIMARY' as const,
          },
        ],
        equipmentIds: ['equipment-123'],
      };

      const expectedExercise = {
        id: 'exercise-123',
        ...dto,
        createdById: userId,
      };

      prismaMock.muscle.findMany.mockResolvedValue([{ id: 'muscle-123' }]);

      prismaMock.equipment.findMany.mockResolvedValue([
        { id: 'equipment-123' },
      ]);

      prismaMock.exercise.create.mockResolvedValue(expectedExercise);

      const result = await service.create(userId, dto);

      expect(result).toEqual(expectedExercise);

      expect(prismaMock.exercise.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            name: 'Supino reto',
            createdById: userId,
          }),
        }),
      );
    });

    it('deve rejeitar musculos duplicados', async () => {
      const dto = {
        name: 'Supino reto',
        type: 'WEIGHT_REPS' as const,
        muscles: [
          { muscleId: 'muscle-123', role: 'PRIMARY' as const },
          { muscleId: 'muscle-123', role: 'SECONDARY' as const },
        ],
        equipmentIds: [],
      };

      await expect(service.create('user-123', dto)).rejects.toThrow(
        'O mesmo musculo nao pode ser associado duas vezes.',
      );

      expect(prismaMock.muscle.findMany).not.toHaveBeenCalled();
      expect(prismaMock.exercise.create).not.toHaveBeenCalled();
    });

    it('deve rejeitar musculos inexistentes', async () => {
      const dto = {
        name: 'Supino reto',
        type: 'WEIGHT_REPS' as const,
        muscles: [{ muscleId: 'muscle-invalido', role: 'PRIMARY' as const }],
        equipmentIds: [],
      };

      prismaMock.muscle.findMany.mockResolvedValue([]);

      await expect(service.create('user-123', dto)).rejects.toThrow(
        'Um ou mais musculos informados nao existem.',
      );

      expect(prismaMock.exercise.create).not.toHaveBeenCalled();
    });

    it('deve rejeitar equipamentos inexistentes', async () => {
      const dto = {
        name: 'Supino reto',
        type: 'WEIGHT_REPS' as const,
        muscles: [{ muscleId: 'muscle-123', role: 'PRIMARY' as const }],
        equipmentIds: ['equipment-invalido'],
      };

      prismaMock.muscle.findMany.mockResolvedValue([{ id: 'muscle-123' }]);

      prismaMock.equipment.findMany.mockResolvedValue([]);

      await expect(service.create('user-123', dto)).rejects.toThrow(
        'Um ou mais equipamentos informados nao existem.',
      );

      expect(prismaMock.exercise.create).not.toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('deve listar exercicios com paginacao', async () => {
      const exercises = [{ id: 'exercise-123', name: 'Supino reto' }];

      prismaMock.exercise.findMany.mockResolvedValue(exercises);
      prismaMock.exercise.count.mockResolvedValue(1);

      const result = await service.findAll('user-123', {
        page: 1,
        limit: 20,
      });

      expect(result).toEqual({
        data: exercises,
        meta: {
          total: 1,
          page: 1,
          limit: 20,
          totalPages: 1,
        },
      });

      expect(prismaMock.exercise.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          skip: 0,
          take: 20,
          where: expect.objectContaining({
            isActive: true,
            OR: [{ createdById: null }, { createdById: 'user-123' }],
          }),
        }),
      );
    });
  });
  describe('findOne', () => {
    it('deve retornar um exercicio existente', async () => {
      const exercise = {
        id: 'exercise-123',
        name: 'Supino reto',
        createdById: 'user-123',
        isActive: true,
      };

      prismaMock.exercise.findFirst.mockResolvedValue(exercise);

      const result = await service.findOne('user-123', 'exercise-123');

      expect(result).toEqual(exercise);

      expect(prismaMock.exercise.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            id: 'exercise-123',
            isActive: true,
            OR: [{ createdById: null }, { createdById: 'user-123' }],
          },
        }),
      );
    });

    it('deve retornar erro quando exercicio nao existir ou nao estiver acessivel', async () => {
      prismaMock.exercise.findFirst.mockResolvedValue(null);

      await expect(
        service.findOne('user-123', 'exercise-invalido'),
      ).rejects.toThrow('Exercicio nao encontrado.');
    });
  });

  describe('update', () => {
    it('deve atualizar o nome de um exercicio', async () => {
      const exercise = {
        id: 'exercise-123',
        name: 'Supino reto atualizado',
        createdById: 'user-123',
      };

      prismaMock.exercise.findFirst.mockResolvedValue({
        id: 'exercise-123',
      });

      prismaMock.exercise.update.mockResolvedValue(exercise);

      const result = await service.update('user-123', 'exercise-123', {
        name: 'Supino reto atualizado',
      });

      expect(result).toEqual(exercise);

      expect(prismaMock.exercise.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'exercise-123' },
          data: expect.objectContaining({
            name: 'Supino reto atualizado',
          }),
        }),
      );
    });

    it('deve impedir atualizacao de exercicio de outro usuario', async () => {
      prismaMock.exercise.findFirst.mockResolvedValue(null);

      await expect(
        service.update('user-123', 'exercise-456', {
          name: 'Tentativa de alteracao',
        }),
      ).rejects.toThrow('Exercicio nao encontrado.');

      expect(prismaMock.exercise.update).not.toHaveBeenCalled();
    });
  });

  describe('remove', () => {
    it('deve arquivar um exercicio', async () => {
      prismaMock.exercise.findFirst.mockResolvedValue({
        id: 'exercise-123',
      });

      prismaMock.exercise.update.mockResolvedValue({
        id: 'exercise-123',
        isActive: false,
      });

      const result = await service.remove('user-123', 'exercise-123');

      expect(result.isActive).toBe(false);

      expect(prismaMock.exercise.update).toHaveBeenCalledWith({
        where: { id: 'exercise-123' },
        data: { isActive: false },
      });
    });

    it('deve impedir arquivamento de exercicio de outro usuario', async () => {
      prismaMock.exercise.findFirst.mockResolvedValue(null);

      await expect(service.remove('user-123', 'exercise-456')).rejects.toThrow(
        'Exercicio nao encontrado.',
      );

      expect(prismaMock.exercise.update).not.toHaveBeenCalled();
    });
  });

  describe('findAllMuscles', () => {
    it('deve retornar todos os musculos em ordem alfabetica', async () => {
      const muscles = [
        { id: '1', name: 'Abdômen' },
        { id: '2', name: 'Bíceps' },
      ];

      prismaMock.muscle.findMany.mockResolvedValue(muscles);

      const result = await service.findAllMuscles();

      expect(result).toEqual(muscles);

      expect(prismaMock.muscle.findMany).toHaveBeenCalledWith({
        orderBy: { name: 'asc' },
      });
    });
  });

  describe('findAllEquipment', () => {
    it('deve retornar todos os equipamentos em ordem alfabetica', async () => {
      const equipment = [
        { id: '1', name: 'Anilhas' },
        { id: '2', name: 'Barra' },
      ];

      prismaMock.equipment.findMany.mockResolvedValue(equipment);

      const result = await service.findAllEquipment();

      expect(result).toEqual(equipment);

      expect(prismaMock.equipment.findMany).toHaveBeenCalledWith({
        orderBy: { name: 'asc' },
      });
    });
  });
});
