import { IsOptional, IsString } from 'class-validator';

export class UpdateSyllabusDto {
  @IsOptional()
  @IsString()
  chapterName?: string;
}