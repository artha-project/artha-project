import { IsString } from 'class-validator';

export class StartTestDto {
  @IsString()
  testId: string;
}