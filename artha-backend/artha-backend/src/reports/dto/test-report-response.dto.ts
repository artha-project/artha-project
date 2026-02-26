export class TestReportResponseDto {
  testId: string;
  status: string;
  totalQuestions: number;
  correct: number;
  accuracy: string | number;
  percentiles: any;
  topExams: any[];
}