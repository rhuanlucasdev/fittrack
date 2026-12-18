import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateExerciseDto } from './dto/create-exercise.dto.js';
import { QueryExercisesDto } from './dto/query-exercises.dto.js';
import { Prisma } from '../../generated/prisma/client.js';
import { UpdateExerciseDto } from './dto/update-exercise.dto.js';

@Injectable()
export class ExercisesServices {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, createExerciseDto: CreateExerciseDto) {
    const {
      name,
      description,
      type,
      muscles,
      equipmentIds = [],
    } = createExerciseDto;

    const musclesIds = muscles.map((muscle) => muscle.muscleId);

    // Impede musculos duplicados.
    if (new Set(musclesIds).size !== musclesIds.length) {
      throw new BadRequestException(
        'O mesmo musculo nao pode ser associado duas vezes.',
      );
    }

    // Impede equipamentos duplicados.
    if (new Set(equipmentIds).size !== equipmentIds.length) {
      throw new BadRequestException(
        'O mesmo equipamento nao pode ser associado duas vezes.',
      );
    }

    // Confere se todos os musculos existem.
    const existingMuscles = await this.prisma.muscle.findMany({
      where: {
        id: { in: musclesIds },
      },
      select: { id: true },
    });

    if (existingMuscles.length !== musclesIds.length) {
      throw new BadRequestException(
        'Um ou mais musculos informados nao existem.',
      );
    }

    // Confere se todos os equipamentos existem.
    const existingEquipment = await this.prisma.equipment.findMany({
      where: {
        id: { in: equipmentIds },
      },
      select: { id: true },
    });

    if (existingEquipment.length !== equipmentIds.length) {
      throw new BadRequestException(
        'Um ou mais equipamentos informados nao existem.',
      );
    }

    // Cria o exercicio e suas associacoes
    return this.prisma.exercise.create({
      data: {
        name,
        description,
        type,
        createdById: userId,
        muscles: {
          create: muscles.map((muscle) => ({
            role: muscle.role,
            muscle: {
              connect: { id: muscle.muscleId },
            },
          })),
        },

        equipment: {
          create: equipmentIds.map((equipmentId) => ({
            equipment: {
              connect: { id: equipmentId },
            },
          })),
        },
      },
      include: {
        muscles: {
          include: {
            muscle: true,
          },
        },
        equipment: {
          include: {
            equipment: true,
          },
        },
      },
    });
  }

  async findAll(userId: string, query: QueryExercisesDto) {
    const { search, type, muscleId, equipmentId, page = 1, limit = 20 } = query;

    const where: Prisma.ExerciseWhereInput = {
      isActive: true,

      OR: [{ createdById: null }, { createdById: userId }],

      ...(search && {
        name: {
          contains: search,
          mode: 'insensitive',
        },
      }),

      ...(type && { type }),

      ...(muscleId && {
        muscles: {
          some: { muscleId },
        },
      }),

      ...(equipmentId && {
        equipment: {
          some: { equipmentId },
        },
      }),
    };

    const skip = (page - 1) * limit;

    const [exercises, total] = await Promise.all([
      this.prisma.exercise.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          name: 'asc',
        },
        include: {
          muscles: {
            include: {
              muscle: true,
            },
          },
          equipment: {
            include: {
              equipment: true,
            },
          },
        },
      }),

      this.prisma.exercise.count({ where }),
    ]);

    return {
      data: exercises,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(userId: string, id: string) {
    const exercise = await this.prisma.exercise.findFirst({
      where: {
        id,
        isActive: true,
        OR: [{ createdById: null }, { createdById: userId }],
      },
      include: {
        muscles: {
          include: {
            muscle: true,
          },
        },
        equipment: {
          include: {
            equipment: true,
          },
        },
      },
    });

    if (!exercise) {
      throw new NotFoundException('Exercicio nao encontrado.');
    }

    return exercise;
  }

  async update(
    userId: string,
    id: string,
    updateExerciseDto: UpdateExerciseDto,
  ) {
    const exercise = await this.prisma.exercise.findFirst({
      where: {
        id,
        createdById: userId,
        isActive: true,
      },
      select: { id: true },
    });

    if (!exercise) {
      throw new NotFoundException('Exercicio nao encontrado.');
    }

    const { name, description, type, muscles, equipmentIds } =
      updateExerciseDto;

    if (muscles !== undefined) {
      const muscleIds = muscles.map((muscle) => muscle.muscleId);

      if (new Set(muscleIds).size !== muscleIds.length) {
        throw new BadRequestException(
          'O mesmo musculo nao pode ser associado duas vezes.',
        );
      }

      const existingMuscles = await this.prisma.muscle.findMany({
        where: { id: { in: muscleIds } },
        select: { id: true },
      });

      if (existingMuscles.length !== muscleIds.length) {
        throw new BadRequestException(
          'Um ou mais musculos informados nao existem.',
        );
      }
    }

    if (equipmentIds !== undefined) {
      if (new Set(equipmentIds).size !== equipmentIds.length) {
        throw new BadRequestException(
          'O mesmo equipamento nao pode ser associado duas vezes.',
        );
      }

      const existingEquipment = await this.prisma.equipment.findMany({
        where: { id: { in: equipmentIds } },
        select: { id: true },
      });

      if (existingEquipment.length !== equipmentIds.length) {
        throw new BadRequestException(
          'Um ou mais equipamentos informados nao existem.',
        );
      }
    }

    return this.prisma.exercise.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(description !== undefined && { description }),
        ...(type !== undefined && { type }),

        ...(muscles !== undefined && {
          muscles: {
            deleteMany: {},
            create: muscles.map((muscle) => ({
              role: muscle.role,
              muscle: {
                connect: { id: muscle.muscleId },
              },
            })),
          },
        }),

        ...(equipmentIds !== undefined && {
          equipment: {
            deleteMany: {},
            create: equipmentIds.map((equipmentId) => ({
              equipment: {
                connect: { id: equipmentId },
              },
            })),
          },
        }),
      },
      include: {
        muscles: {
          include: { muscle: true },
        },
        equipment: {
          include: { equipment: true },
        },
      },
    });
  }

  async remove(userId: string, id: string) {
    const exercise = await this.prisma.exercise.findFirst({
      where: {
        id,
        createdById: userId,
        isActive: true,
      },
    });

    if (!exercise) {
      throw new NotFoundException('Exercicio nao encontrado.');
    }

    return this.prisma.exercise.update({
      where: { id },
      data: {
        isActive: false,
      },
    });
  }

  async findAllMuscles() {
    return this.prisma.muscle.findMany({
      orderBy: {
        name: 'asc',
      },
    });
  }

  async findAllEquipment() {
    return this.prisma.equipment.findMany({
      orderBy: {
        name: 'asc',
      },
    });
  }
}
