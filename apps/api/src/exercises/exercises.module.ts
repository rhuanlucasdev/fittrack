import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { ExercisesController } from './exercises.controller.js';
import { ExercisesServices } from './exercises.service.js';

@Module({
  imports: [PrismaModule],
  controllers: [ExercisesController],
  providers: [ExercisesServices],
})
export class ExercisesModule {}
