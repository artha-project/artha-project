import { IsString, IsNotEmpty, IsOptional, IsObject } from 'class-validator';

export class CreateQuestionDto {
  @IsString()
  @IsNotEmpty()
  syllabusId: string;

  @IsString()
  @IsNotEmpty()
  question: string;

  @IsObject()
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };

  @IsString()
  @IsNotEmpty()
  correctAnswer: string;

  @IsOptional()
  @IsString()
  explanation?: string;

  @IsString()
  @IsNotEmpty()
  difficulty: string;
}