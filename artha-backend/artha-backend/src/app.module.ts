import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';

import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { TestsModule } from './tests/tests.module';
import { PaymentModule } from './payment/payment.module';
import { CounselingModule } from './counseling/counseling.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { ExamsModule } from './exams/exams.module';
import { SyllabusModule } from './syllabus/syllabus.module';
import { SubjectsModule } from './subjects/subjects.module';
import { QuestionModule } from './questions/questions.module';
import { ReportsModule } from './reports/reports.module';
import { RolesGuard } from './common/guards/roles.guard';
import { AdminModule } from './admin/admin.module';
import { UserModule } from './user/user.module';
import { TestQuestionsModule } from './test-questions/test-questions.module';
import { TestAttemptsModule } from './test-attempts/test-attempts.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 10,
      },
    ]),

    PrismaModule,
    AuthModule,
    TestsModule,
    PaymentModule,
    CounselingModule,
    DashboardModule,
    ExamsModule,
    SyllabusModule,
    SubjectsModule,
    QuestionModule,
    ReportsModule,
    AdminModule,
    UserModule,
    TestQuestionsModule,
    TestAttemptsModule,
  ],

  // providers: [
  //   {
  //     provide: APP_GUARD,
  //     useClass: RolesGuard,
  //   },
  // ],
})
export class AppModule {}