import { IsString, IsOptional, IsNumber } from 'class-validator';

export class CreateSubjectDto {
  @IsString()
  examId: string;

  @IsString()
  subjectName: string;

  @IsOptional()
  @IsNumber()
  weightage?: number;
}