import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TestAttemptsService {
  constructor(private prisma: PrismaService) {}

  // 🟢 Start Test
  async startTest(userId: string, testId: string) {
    const test = await this.prisma.test.findUnique({
      where: { id: testId },
      include: {
        questions: {
          include: { question: true },
        },
      },
    });

    if (!test) throw new NotFoundException('Test not found');

    const attempt = await this.prisma.testAttempt.create({
      data: {
        userId,
        testId,
        status: 'IN_PROGRESS',
      },
    });

    return {
      attemptId: attempt.id,
      questions: test.questions.map((tq) => tq.question),
    };
  }

  // 🟢 Submit Answer
  async submitAnswer(
    attemptId: string,
    questionId: string,
    selectedAnswer: string,
  ) {
    const attempt = await this.prisma.testAttempt.findUnique({
      where: { id: attemptId },
    });

    if (!attempt) throw new NotFoundException('Attempt not found');

    const question = await this.prisma.question.findUnique({
      where: { id: questionId },
    });

    if (!question) throw new NotFoundException('Question not found');

    const isCorrect = question.correctAnswer === selectedAnswer;

    return this.prisma.testAttemptAnswer.upsert({
      where: {
        attemptId_questionId: {
          attemptId,
          questionId,
        },
      },
      update: {
        selectedAnswer,
        isCorrect,
        correctAnswer: question.correctAnswer,
        explanation: question.explanation,
      },
      create: {
        attemptId,
        questionId,
        selectedAnswer,
        isCorrect,
        correctAnswer: question.correctAnswer,
        explanation: question.explanation,
      },
    });
  }

  // 🟢 Finish Test (Calculate Score)
  async finishTest(attemptId: string) {
    const answers = await this.prisma.testAttemptAnswer.findMany({
      where: { attemptId },
    });

    if (!answers.length) {
      throw new BadRequestException('No answers submitted');
    }

    const correctCount = answers.filter((a) => a.isCorrect).length;
    const wrongCount = answers.filter((a) => a.isCorrect === false).length;

    const totalScore = correctCount * 4 - wrongCount * 1;

    await this.prisma.testAttempt.update({
      where: { id: attemptId },
      data: {
        status: 'COMPLETED',
        completedAt: new Date(),
        totalScore,
      },
    });

    return {
      correct: correctCount,
      wrong: wrongCount,
      totalScore,
    };
  }

  // 🟢 Get Report
  async getReport(attemptId: string) {
    return this.prisma.testAttempt.findUnique({
      where: { id: attemptId },
      include: {
        answers: {
          include: {
            question: true,
          },
        },
        test: true,
      },
    });
  }
}