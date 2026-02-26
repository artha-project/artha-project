import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { TestAttemptsService } from './test-attempts.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';

@Controller('test-attempts')
@UseGuards(JwtAuthGuard)
export class TestAttemptsController {
  constructor(private readonly service: TestAttemptsService) {}

  @Post('start')
  start(@Body() body: { testId: string }, req: any) {
    return this.service.startTest(req.user.id, body.testId);
  }

  @Post(':attemptId/answer')
  submit(
    @Param('attemptId') attemptId: string,
    @Body() body: { questionId: string; selectedAnswer: string },
  ) {
    return this.service.submitAnswer(
      attemptId,
      body.questionId,
      body.selectedAnswer,
    );
  }

  @Post(':attemptId/finish')
  finish(@Param('attemptId') attemptId: string) {
    return this.service.finishTest(attemptId);
  }

  @Get(':attemptId/report')
  report(@Param('attemptId') attemptId: string) {
    return this.service.getReport(attemptId);
  }
}