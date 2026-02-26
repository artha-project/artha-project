import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTestDto } from './dto/create-test.dto';
import { UpdateTestDto } from './dto/update-test.dto';
import { AddTestQuestionsDto } from './dto/add-test-questions.dto';

@Injectable()
export class TestsService {
  constructor(private prisma: PrismaService) {}

  // Create Test
  async create(dto: CreateTestDto) {
  const exam = await this.prisma.exam.findUnique({
    where: { id: dto.examId },
  });

  if (!exam) {
    throw new NotFoundException('Exam not found');
  }

  return this.prisma.test.create({
    data: {
      examId: dto.examId,
      name: dto.name,
      testCategory: dto.testCategory,
      testMode: dto.testMode,
      durationMinutes: dto.durationMinutes,
      totalQuestions: dto.totalQuestions,
      negativeMarking: dto.negativeMarking,
      passingScore: dto.passingScore,
      instructions: dto.instructions,
      questionSelection: dto.questionSelection,
    },
  });
}

  // Get All Tests (with question count)
  async findAll() {
    return this.prisma.test.findMany({
      include: {
        exam: true,
        _count: {
          select: { questions: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Get Single Test
  async findOne(id: string) {
    const test = await this.prisma.test.findUnique({
      where: { id },
      include: {
        exam: true,
        questions: {
          include: {
            question: true,
          },
        },
      },
    });

    if (!test) {
      throw new NotFoundException('Test not found');
    }

    return test;
  }

  // Update Test
  async update(id: string, dto: UpdateTestDto) {
  const existing = await this.prisma.test.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new NotFoundException('Test not found');
  }

  return this.prisma.test.update({
    where: { id },
    data: {
      ...(dto.name !== undefined && { name: dto.name }),
      ...(dto.testCategory !== undefined && { testCategory: dto.testCategory }),
      ...(dto.testMode !== undefined && { testMode: dto.testMode }),
      ...(dto.durationMinutes !== undefined && { durationMinutes: dto.durationMinutes }),
      ...(dto.totalQuestions !== undefined && { totalQuestions: dto.totalQuestions }),
      ...(dto.negativeMarking !== undefined && { negativeMarking: dto.negativeMarking }),
      ...(dto.passingScore !== undefined && { passingScore: dto.passingScore }),
      ...(dto.instructions !== undefined && { instructions: dto.instructions }),
      ...(dto.questionSelection !== undefined && { questionSelection: dto.questionSelection }),
    },
  });
}

  // Delete Test
  async remove(id: string) {
    const existing = await this.prisma.test.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException('Test not found');
    }

    return this.prisma.test.delete({
      where: { id },
    });
  }

  // Add Questions to Test (Transaction Safe)
  async addQuestions(testId: string, dto: AddTestQuestionsDto) {
    const test = await this.prisma.test.findUnique({
      where: { id: testId },
      include: { exam: true },
    });

    if (!test) {
      throw new NotFoundException('Test not found');
    }

    const questions = await this.prisma.question.findMany({
      where: {
        id: { in: dto.questionIds },
      },
      include: {
        syllabus: {
          include: { subject: true },
        },
      },
    });

    if (questions.length !== dto.questionIds.length) {
      throw new BadRequestException('Some questions not found');
    }

    // Validate all questions belong to same exam
    for (const q of questions) {
      if (q.syllabus.subject.examId !== test.examId) {
        throw new BadRequestException(
          'Question does not belong to the same exam',
        );
      }
    }

    // Transaction
   return this.prisma.$transaction(
  questions.map((q) =>
    this.prisma.testQuestion.create({
      data: {
        testId: testId,
        questionId: q.id,

        // snapshot fields (REQUIRED)
        questionText: q.question,
        options: q.options,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
        difficulty: q.difficulty,

        // optional defaults
        marks: 1,
        negativeMarks: 0,
      },
    }),
  ),
);
  }
}