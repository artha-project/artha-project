import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSyllabusDto } from './dto/create-syllabus.dto';
import { UpdateSyllabusDto } from './dto/update-syllabus.dto';

@Injectable()
export class SyllabusService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateSyllabusDto) {
    const subject = await this.prisma.subject.findUnique({
      where: { id: dto.subjectId },
    });

    if (!subject) {
      throw new NotFoundException('Subject not found');
    }

    return this.prisma.syllabus.create({
      data: {
        subjectId: dto.subjectId,
        chapterName: dto.chapterName,
        weightage: dto.weightage,
      },
    });
  }

  findBySubject(subjectId: string) {
    return this.prisma.syllabus.findMany({
      where: { subjectId },
    });
  }

  async update(id: string, dto: UpdateSyllabusDto) {
  const syllabus = await this.prisma.syllabus.findUnique({
    where: { id },
  });

  if (!syllabus) {
    throw new NotFoundException('Syllabus not found');
  }

  return this.prisma.syllabus.update({
    where: { id },
    data: {
      chapterName: dto.chapterName,

    },
  });
}

  remove(id: string) {
    return this.prisma.syllabus.delete({
      where: { id },
    });
  }
}