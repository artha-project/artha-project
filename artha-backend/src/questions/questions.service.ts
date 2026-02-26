import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';

@Injectable()
export class QuestionService {
  constructor(private prisma: PrismaService) {}

  async getAll() {
    return this.prisma.question.findMany({
      include: {
        syllabus: {
          include: {
            subject: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getOne(id: string) {
    const question = await this.prisma.question.findUnique({
      where: { id },
      include: {
        syllabus: {
          include: {
            subject: true,
          },
        },
      },
    });

    if (!question) {
      throw new NotFoundException('Question not found');
    }

    return question;
  }

  async getBySyllabus(syllabusId: string) {
    return this.prisma.question.findMany({
      where: { syllabusId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(dto: CreateQuestionDto) {
    const syllabusExists = await this.prisma.syllabus.findUnique({
      where: { id: dto.syllabusId },
    });

    if (!syllabusExists) {
      throw new NotFoundException('Syllabus not found');
    }

    return this.prisma.question.create({
      data: {
        question: dto.question,
        options: dto.options,
        correctAnswer: dto.correctAnswer,
        explanation: dto.explanation ?? null,
        difficulty: dto.difficulty,
        syllabus: {
          connect: { id: dto.syllabusId },
        },
      },
    });
  }

  async update(id: string, dto: UpdateQuestionDto) {
    const existing = await this.prisma.question.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException('Question not found');
    }

    return this.prisma.question.update({
      where: { id },
      data: {
        ...(dto.question !== undefined && { question: dto.question }),
        ...(dto.options !== undefined && { options: dto.options }),
        ...(dto.correctAnswer !== undefined && { correctAnswer: dto.correctAnswer }),
        ...(dto.explanation !== undefined && { explanation: dto.explanation }),
        ...(dto.difficulty !== undefined && { difficulty: dto.difficulty }),
      },
    });
  }

  async remove(id: string) {
    const existing = await this.prisma.question.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException('Question not found');
    }

    return this.prisma.question.delete({
      where: { id },
    });
  }
}