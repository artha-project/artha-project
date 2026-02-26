import { Module } from '@nestjs/common';
import { TestQuestionsService } from './test-questions.service';
import { TestQuestionsController } from './test-questions.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [TestQuestionsController],
  providers: [TestQuestionsService, PrismaService],
})
export class TestQuestionsModule {}