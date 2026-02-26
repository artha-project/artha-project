import { IsString, IsOptional, IsNumber } from 'class-validator';

export class CreateSyllabusDto {
  @IsString()
  subjectId: string;

  @IsString()
  chapterName: string;

  @IsOptional()
  @IsNumber()
  weightage?: number;
}