import { IsString, IsDateString, IsIn } from 'class-validator';

export class BookSessionDto {
  @IsString()
  @IsIn(['career', 'mental_health'])
  sessionType: string;

  @IsDateString()
  scheduledAt: string;
}
