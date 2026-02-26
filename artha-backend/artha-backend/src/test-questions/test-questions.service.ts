import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTestQuestionDto } from './dto/create-test-question.dto';

@Injectable()
export class TestQuestionsService {
  constructor(private prisma: PrismaService) {}

  // 🔹 Add Question to Test (Snapshot Copy)
  async addQuestion(dto: CreateTestQuestionDto) {
    const test = await this.prisma.test.findUnique({
      where: { id: dto.testId },
    });

    if (!test) {
      throw new NotFoundException('Test not found');
    }

    const question = await this.prisma.question.findUnique({
      where: { id: dto.questionId },
    });

    if (!question) {
      throw new NotFoundException('Question not found');
    }

    try {
      return await this.prisma.testQuestion.create({
        data: {
          testId: dto.testId,
          questionId: dto.questionId,

          // Snapshot fields
          questionText: question.question,
          options: question.options,
          correctAnswer: question.correctAnswer,
          explanation: question.explanation,
          difficulty: question.difficulty,

          marks: 1,
          negativeMarks: 0,
        },
      });
    } catch (error) {
      throw new ConflictException(
        'Question already added to this test',
      );
    }
  }

  // 🔹 Get All Questions of a Test (Snapshot Data Only)
  async getQuestionsByTest(testId: string) {
    const test = await this.prisma.test.findUnique({
      where: { id: testId },
    });

    if (!test) {
      throw new NotFoundException('Test not found');
    }

    return this.prisma.testQuestion.findMany({
      where: { testId },
      orderBy: { createdAt: 'asc' },
    });
  }

  // 🔹 Remove Question from Test
  async removeQuestion(testId: string, questionId: string) {
    try {
      return await this.prisma.testQuestion.delete({
        where: {
          testId_questionId: {
            testId,
            questionId,
          },
        },
      });
    } catch (error) {
      throw new NotFoundException(
        'Question not found in this test',
      );
    }
  }
}