import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async getDetailedReport(attemptId: string) {
    const attempt = await this.prisma.testAttempt.findUnique({
      where: { id: attemptId },
      include: {
        test: {
          include: {
            exam: true,
          },
        },
        answers: {
          include: {
            question: {
              include: {
                syllabus: {
                  include: {
                    subject: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!attempt) {
      throw new NotFoundException('Attempt not found');
    }

    const totalQuestions = attempt.answers.length;
    const correct = attempt.answers.filter(a => a.isCorrect).length;
    const wrong = attempt.answers.filter(a => a.isCorrect === false).length;
    const skipped = totalQuestions - correct - wrong;

    const accuracy =
      totalQuestions > 0
        ? ((correct / totalQuestions) * 100).toFixed(2)
        : 0;

    return {
      testName: attempt.test.name,
      examName: attempt.test.exam.name,
      totalScore: attempt.totalScore,
      correct,
      wrong,
      skipped,
      accuracy: `${accuracy}%`,
      startedAt: attempt.startedAt,
      completedAt: attempt.completedAt,
      answers: attempt.answers,
    };
  }
}