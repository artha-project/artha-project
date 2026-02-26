import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateSubjectDto } from "./dto/create-subject.dto";
import { UpdateSubjectDto } from "./dto/update-subject.dto";

@Injectable()
export class SubjectsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateSubjectDto) {
    const exam = await this.prisma.exam.findUnique({
      where: { id: dto.examId },
    });

    if (!exam) {
      throw new NotFoundException("Exam not found");
    }

    return this.prisma.subject.create({
      data: {
        examId: dto.examId,
        subjectName: dto.subjectName,
        weightage: dto.weightage,
      },
    });
  }

  findByExam(examId: string) {
    return this.prisma.subject.findMany({
      where: { examId },
    });
  }

  async update(id: string, dto: UpdateSubjectDto) {
    const subject = await this.prisma.subject.findUnique({
      where: { id },
    });

    if (!subject) {
      throw new NotFoundException("Subject not found");
    }

    return this.prisma.subject.update({
      where: { id },
      data: {
        ...dto,
      },
    });
  }

  remove(id: string) {
    return this.prisma.subject.delete({
      where: { id },
    });
  }
}
