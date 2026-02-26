import { IsUUID } from 'class-validator';

export class GetTestReportParamDto {
  @IsUUID()
  id: string;
}