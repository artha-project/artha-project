import { IsIn } from 'class-validator';

export class CreateOrderDto {
  @IsIn(['basic', 'premium', 'mastery'])
  packageType: string;
}
