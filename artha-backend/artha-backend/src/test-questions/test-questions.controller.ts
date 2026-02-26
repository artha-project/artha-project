import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { TestQuestionsService } from './test-questions.service';
import { CreateTestQuestionDto } from './dto/create-test-question.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('test-questions')
export class TestQuestionsController {
  constructor(private readonly service: TestQuestionsService) {}

  // 🔹 Add Question to Test (ADMIN Only)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Post()
  addQuestion(@Body() dto: CreateTestQuestionDto) {
    return this.service.addQuestion(dto);
  }

  // 🔹 Get All Questions of a Test (Public or Protect Later)
  @Get(':testId')
  getQuestions(@Param('testId') testId: string) {
    return this.service.getQuestionsByTest(testId);
  }

  // 🔹 Remove Question from Test (ADMIN Only)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Delete(':testId/:questionId')
  removeQuestion(
    @Param('testId') testId: string,
    @Param('questionId') questionId: string,
  ) {
    return this.service.removeQuestion(testId, questionId);
  }
}