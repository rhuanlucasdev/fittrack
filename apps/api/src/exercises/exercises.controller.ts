import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { ExercisesServices } from './exercises.service.js';
import { AuthGuard } from '../auth/guards/auth/auth.guard.js';
import { CreateExerciseDto } from './dto/create-exercise.dto.js';
import { QueryExercisesDto } from './dto/query-exercises.dto.js';
import { UpdateExerciseDto } from './dto/update-exercise.dto.js';

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    email: string;
  };
}

@Controller('exercises')
export class ExercisesController {
  constructor(private readonly exercisesService: ExercisesServices) {}

  @UseGuards(AuthGuard)
  @Post()
  create(
    @Req() request: AuthenticatedRequest,
    @Body() createExerciseDto: CreateExerciseDto,
  ) {
    return this.exercisesService.create(request.user.id, createExerciseDto);
  }

  @UseGuards(AuthGuard)
  @Get()
  findAll(
    @Req() request: AuthenticatedRequest,
    @Query() query: QueryExercisesDto,
  ) {
    return this.exercisesService.findAll(request.user.id, query);
  }

  @UseGuards(AuthGuard)
  @Get('muscles')
  findAllMuscles() {
    return this.exercisesService.findAllMuscles();
  }

  @UseGuards(AuthGuard)
  @Get('equipment')
  findAllEquipment() {
    return this.exercisesService.findAllEquipment();
  }

  @UseGuards(AuthGuard)
  @Get(':id')
  findOne(@Req() request: AuthenticatedRequest, @Param('id') id: string) {
    return this.exercisesService.findOne(request.user.id, id);
  }

  @UseGuards(AuthGuard)
  @Patch(':id')
  update(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() updateExerciseDto: UpdateExerciseDto,
  ) {
    return this.exercisesService.update(request.user.id, id, updateExerciseDto);
  }

  @UseGuards(AuthGuard)
  @Delete(':id')
  remove(@Req() request: AuthenticatedRequest, @Param('id') id: string) {
    return this.exercisesService.remove(request.user.id, id);
  }
}
