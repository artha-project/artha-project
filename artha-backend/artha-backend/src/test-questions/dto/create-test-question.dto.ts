import { IsInt, IsString } from 'class-validator';

export class CreateTestQuestionDto {
  @IsString()
  testId: string;

  @IsString()
  questionId: string;
}