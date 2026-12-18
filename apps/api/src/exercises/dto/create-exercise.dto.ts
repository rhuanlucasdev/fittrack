import {
  ArrayNotEmpty,
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ExerciseType, MuscleRole } from '../../../generated/prisma/enums.js';

class ExerciseMuscleDto {
  @IsUUID()
  muscleId: string;

  @IsEnum(MuscleRole)
  role: MuscleRole;
}

export class CreateExerciseDto {
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @IsEnum(ExerciseType)
  type: ExerciseType;

  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => ExerciseMuscleDto)
  muscles: ExerciseMuscleDto[];

  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  equipmentIds?: string[];
}
