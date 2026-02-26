import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateExamDto } from './dto/create-exam.dto';
import { UpdateExamDto } from './dto/update-exam.dto';

@Injectable()
export class ExamsService {
  constructor(private prisma: PrismaService) {}

  // ✅ CREATE (FIXED UNIQUE ERROR)
  async create(dto: CreateExamDto) {
    const existing = await this.prisma.exam.findUnique({
      where: { name: dto.name },
    });

    if (existing) {
      throw new ConflictException('Exam with this name already exists');
    }

    return this.prisma.exam.create({
      data: dto,
    });
  }

  // ✅ GET ALL
  findAll() {
    return this.prisma.exam.findMany();
  }

  // ✅ NEW: GET BY CATEGORY (IMPORTANT)
  async findByCategory(category: string) {
    const exam = await this.prisma.exam.findFirst({
      where: { category },
    });

    if (!exam) {
      throw new NotFoundException('Exam not found for this category');
    }

    return exam;
  }

  // ✅ GET ONE
  async findOne(id: string) {
    const exam = await this.prisma.exam.findUnique({
      where: { id },
      include: {
        subjects: true,
        tests: true,
      },
    });

    if (!exam) {
      throw new NotFoundException('Exam not found');
    }

    return exam;
  }

  // ✅ UPDATE
  async update(id: string, dto: UpdateExamDto) {
    const existingExam = await this.prisma.exam.findUnique({
      where: { id },
    });

    if (!existingExam) {
      throw new NotFoundException('Exam not found');
    }

    return this.prisma.exam.update({
      where: { id },
      data: dto,
    });
  }

  // ✅ DELETE
  async remove(id: string) {
    const existingExam = await this.prisma.exam.findUnique({
      where: { id },
    });

    if (!existingExam) {
      throw new NotFoundException('Exam not found');
    }

    return this.prisma.exam.delete({
      where: { id },
    });
  }
}