import { IsArray, ArrayNotEmpty, IsString } from 'class-validator';

export class AddTestQuestionsDto {
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  questionIds: string[];
}