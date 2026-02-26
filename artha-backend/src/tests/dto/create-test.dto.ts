import {
  IsString,
  IsOptional,
  IsInt,
  IsNumber,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateTestDto {
  @IsString()
  examId: string;

  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  testCategory?: string;

  @IsOptional()
  @IsString()
  testMode?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  durationMinutes?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  totalQuestions?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  negativeMarking?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  passingScore?: number;

  @IsOptional()
  @IsString()
  instructions?: string;

  @IsOptional()
  @IsString()
  questionSelection?: string;
}