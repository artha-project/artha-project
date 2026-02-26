#!/bin/bash
set -e

# COUNSELING MODULE
cat > src/counseling/dto/book-session.dto.ts << 'EOF'
import { IsString, IsDateString, IsIn } from 'class-validator';

export class BookSessionDto {
  @IsString()
  @IsIn(['career', 'mental_health'])
  sessionType: string;

  @IsDateString()
  scheduledAt: string;
}
EOF

cat > src/counseling/counseling.service.ts << 'EOF'
import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CounselingService {
  constructor(private prisma: PrismaService) {}

  async bookSession(userId: string, sessionType: string, scheduledAt: string) {
    // Check if user has active subscription with counseling access
    const subscription = await this.prisma.subscription.findFirst({
      where: {
        userId,
        isActive: true,
        ...(sessionType === 'career' ? { hasCoaching: true, coachingSessions: { gt: 0 } } : {}),
        ...(sessionType === 'mental_health' ? { hasMentalHealth: true, mentalHealthSessions: { gt: 0 } } : {}),
      },
    });

    if (!subscription) {
      throw new BadRequestException('No active subscription with counseling access');
    }

    const session = await this.prisma.counselingSession.create({
      data: {
        userId,
        sessionType,
        scheduledAt: new Date(scheduledAt),
        status: 'scheduled',
      },
    });

    // Deduct session count
    if (sessionType === 'career') {
      await this.prisma.subscription.update({
        where: { id: subscription.id },
        data: { coachingSessions: { decrement: 1 } },
      });
    } else {
      await this.prisma.subscription.update({
        where: { id: subscription.id },
        data: { mentalHealthSessions: { decrement: 1 } },
      });
    }

    return session;
  }

  async getUserSessions(userId: string) {
    return await this.prisma.counselingSession.findMany({
      where: { userId },
      orderBy: { scheduledAt: 'desc' },
    });
  }

  async getAvailableSlots() {
    // Return available slots for next 7 days
    const slots = [];
    const now = new Date();

    for (let i = 1; i <= 7; i++) {
      const date = new Date(now);
      date.setDate(date.getDate() + i);
      
      // Add slots for 9 AM to 8 PM
      for (let hour = 9; hour <= 20; hour++) {
        date.setHours(hour, 0, 0, 0);
        slots.push({
          datetime: date.toISOString(),
          available: true,
        });
      }
    }

    return slots;
  }
}
EOF

cat > src/counseling/counseling.controller.ts << 'EOF'
import { Controller, Post, Get, Body, UseGuards, Req } from '@nestjs/common';
import { CounselingService } from './counseling.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { BookSessionDto } from './dto/book-session.dto';

@Controller('counseling')
@UseGuards(JwtAuthGuard)
export class CounselingController {
  constructor(private counselingService: CounselingService) {}

  @Post('book')
  bookSession(@Req() req, @Body() dto: BookSessionDto) {
    return this.counselingService.bookSession(req.user.userId, dto.sessionType, dto.scheduledAt);
  }

  @Get('sessions')
  getSessions(@Req() req) {
    return this.counselingService.getUserSessions(req.user.userId);
  }

  @Get('available-slots')
  getAvailableSlots() {
    return this.counselingService.getAvailableSlots();
  }
}
EOF

cat > src/counseling/counseling.module.ts << 'EOF'
import { Module } from '@nestjs/common';
import { CounselingService } from './counseling.service';
import { CounselingController } from './counseling.controller';

@Module({
  controllers: [CounselingController],
  providers: [CounselingService],
})
export class CounselingModule {}
EOF

echo "✓ Counseling module created"

# DASHBOARD MODULE
cat > src/dashboard/dashboard.service.ts << 'EOF'
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getOverview(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        testAttempts: {
          where: { status: 'completed' },
          orderBy: { completedAt: 'desc' },
          take: 1,
        },
        progress: true,
        subscriptions: {
          where: { isActive: true },
          take: 1,
        },
      },
    });

    const latestTest = user.testAttempts[0];
    const daysSinceTest = latestTest
      ? Math.floor((Date.now() - new Date(latestTest.completedAt).getTime()) / (1000 * 60 * 60 * 24))
      : null;

    return {
      user: {
        name: user.name,
        email: user.email,
      },
      daysSinceTest,
      subscription: user.subscriptions[0] || null,
      progress: user.progress || null,
      latestTestScore: latestTest?.rawScores || null,
    };
  }

  async getRoadmap(userId: string) {
    const progress = await this.prisma.userProgress.findUnique({
      where: { userId },
    });

    const roadmap = {
      currentMonth: progress?.currentMonth || 1,
      totalMonths: 6,
      completionPercentage: progress ? Math.round((progress.currentMonth / 6) * 100) : 0,
      months: [
        {
          month: 1,
          title: 'Foundation Building',
          tasks: ['Number Systems', 'Percentages', 'Basic Reasoning', 'Current Affairs'],
          status: progress?.currentMonth > 1 ? 'completed' : 'current',
        },
        {
          month: 2,
          title: 'Skill Development',
          tasks: ['Algebra', 'Advanced Reasoning', 'English Grammar', '1st Mock Test'],
          status: progress?.currentMonth === 2 ? 'current' : progress?.currentMonth > 2 ? 'completed' : 'pending',
        },
        {
          month: 3,
          title: 'Speed & Accuracy',
          tasks: ['Time Management', 'Topic Mocks', 'Error Analysis', 'Vocabulary'],
          status: progress?.currentMonth === 3 ? 'current' : progress?.currentMonth > 3 ? 'completed' : 'pending',
        },
        {
          month: 4,
          title: 'Mock Tests',
          tasks: ['Weekly Mocks', 'Previous Papers', 'Weak Topics', 'Apply for Exam'],
          status: progress?.currentMonth === 4 ? 'current' : progress?.currentMonth > 4 ? 'completed' : 'pending',
        },
        {
          month: 5,
          title: 'Consolidation',
          tasks: ['GK Revision', 'Current Affairs', 'Speed Drills', 'Confidence Mocks'],
          status: progress?.currentMonth === 5 ? 'current' : progress?.currentMonth > 5 ? 'completed' : 'pending',
        },
        {
          month: 6,
          title: 'Final Prep',
          tasks: ['Daily Mocks', 'Revision', 'Deadlines', 'Confidence'],
          status: progress?.currentMonth === 6 ? 'current' : 'pending',
        },
      ],
    };

    return roadmap;
  }

  async getProgress(userId: string) {
    const progress = await this.prisma.userProgress.findUnique({
      where: { userId },
    });

    return progress || { message: 'No progress data yet' };
  }
}
EOF

cat > src/dashboard/dashboard.controller.ts << 'EOF'
import { Controller, Get, UseGuards, Req } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('dashboard')
@UseGuards(JwtAuthGuard)
export class DashboardController {
  constructor(private dashboardService: DashboardService) {}

  @Get('overview')
  getOverview(@Req() req) {
    return this.dashboardService.getOverview(req.user.userId);
  }

  @Get('roadmap')
  getRoadmap(@Req() req) {
    return this.dashboardService.getRoadmap(req.user.userId);
  }

  @Get('progress')
  getProgress(@Req() req) {
    return this.dashboardService.getProgress(req.user.userId);
  }
}
EOF

cat > src/dashboard/dashboard.module.ts << 'EOF'
import { Module } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';

@Module({
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
EOF

echo "✓ Dashboard module created"

# EXAM MODULE
cat > src/exam/exam.service.ts << 'EOF'
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ExamService {
  constructor(private prisma: PrismaService) {}

  async getAllExams() {
    return await this.prisma.exam.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    });
  }

  async getExamById(id: string) {
    return await this.prisma.exam.findUnique({
      where: { id },
      include: {
        resources: true,
      },
    });
  }

  async getExamsByCategory(category: string) {
    return await this.prisma.exam.findMany({
      where: { category, isActive: true },
      orderBy: { name: 'asc' },
    });
  }
}
EOF

cat > src/exam/exam.controller.ts << 'EOF'
import { Controller, Get, Param, Query } from '@nestjs/common';
import { ExamService } from './exam.service';

@Controller('exam')
export class ExamController {
  constructor(private examService: ExamService) {}

  @Get()
  getAllExams(@Query('category') category?: string) {
    if (category) {
      return this.examService.getExamsByCategory(category);
    }
    return this.examService.getAllExams();
  }

  @Get(':id')
  getExamById(@Param('id') id: string) {
    return this.examService.getExamById(id);
  }
}
EOF

cat > src/exam/exam.module.ts << 'EOF'
import { Module } from '@nestjs/common';
import { ExamService } from './exam.service';
import { ExamController } from './exam.controller';

@Module({
  controllers: [ExamController],
  providers: [ExamService],
  exports: [ExamService],
})
export class ExamModule {}
EOF

echo "✓ Exam module created"

# APP MODULE
cat > src/app.module.ts << 'EOF'
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { TestModule } from './test/test.module';
import { PaymentModule } from './payment/payment.module';
import { CounselingModule } from './counseling/counseling.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { ExamModule } from './exam/exam.module';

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
    TestModule,
    PaymentModule,
    CounselingModule,
    DashboardModule,
    ExamModule,
  ],
})
export class AppModule {}
EOF

# MAIN ENTRY POINT
cat > src/main.ts << 'EOF'
import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const logger = new Logger('Bootstrap');

  // CORS
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // API prefix
  app.setGlobalPrefix('api');

  const port = process.env.PORT || 4000;
  await app.listen(port);

  logger.log(\`🚀 Artha Backend API running on http://localhost:\${port}/api\`);
  logger.log(\`📊 Environment: \${process.env.NODE_ENV || 'development'}\`);
}

bootstrap();
EOF

echo "✓ Main app files created"

# SEED FILE
cat > prisma/seed.ts << 'EOF'
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create sample exams
  const exams = [
    {
      name: 'SSC CGL',
      category: 'central_govt',
      weights: { quantitative: 0.3, logical: 0.3, verbal: 0.2, personality: 0.2 },
      salaryRange: '₹44,900 - ₹1,42,400/month',
      frequency: 'Annual',
      prepTimeMonths: 6,
    },
    {
      name: 'IBPS PO',
      category: 'banking',
      weights: { quantitative: 0.35, logical: 0.25, verbal: 0.25, personality: 0.15 },
      salaryRange: '₹52,000 - ₹1,10,000/month',
      frequency: 'Annual',
      prepTimeMonths: 6,
    },
    {
      name: 'UPSC CSE',
      category: 'central_govt',
      weights: { quantitative: 0.2, logical: 0.3, verbal: 0.3, personality: 0.2 },
      salaryRange: '₹56,100+',
      frequency: 'Annual',
      prepTimeMonths: 12,
    },
    {
      name: 'JEE Main',
      category: 'engineering',
      weights: { quantitative: 0.5, logical: 0.3, verbal: 0.1, personality: 0.1 },
      salaryRange: '₹3-8 LPA (avg)',
      frequency: 'Twice a year',
      prepTimeMonths: 12,
    },
    {
      name: 'NEET UG',
      category: 'medical',
      weights: { quantitative: 0.4, logical: 0.3, verbal: 0.2, personality: 0.1 },
      salaryRange: '₹6-15 LPA (avg)',
      frequency: 'Annual',
      prepTimeMonths: 12,
    },
  ];

  for (const exam of exams) {
    await prisma.exam.upsert({
      where: { name: exam.name },
      update: {},
      create: exam,
    });
  }

  console.log('✅ Exams seeded');

  // Create sample questions
  const questions = [
    {
      section: 'quantitative',
      text: 'If 20% of a number is 40, what is 50% of that number?',
      options: ['50', '100', '150', '200'],
      correctAnswer: 1,
      difficulty: 'medium',
      examTags: ['SSC CGL', 'IBPS PO'],
    },
    {
      section: 'logical',
      text: 'If APPLE is coded as BQQMF, how is MANGO coded?',
      options: ['NBOHP', 'NBOHQ', 'NBOHO', 'NBPHO'],
      correctAnswer: 0,
      difficulty: 'medium',
      examTags: ['SSC CGL', 'UPSC CSE'],
    },
    {
      section: 'verbal',
      text: 'Choose the word most similar in meaning to UBIQUITOUS:',
      options: ['Rare', 'Omnipresent', 'Ancient', 'Obvious'],
      correctAnswer: 1,
      difficulty: 'hard',
      examTags: ['UPSC CSE'],
    },
  ];

  for (const question of questions) {
    await prisma.question.create({ data: question });
  }

  console.log('✅ Questions seeded');
  console.log('✅ Database seeding complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
EOF

echo "✓ Seed file created"
echo ""
echo "✅ Complete Artha NestJS backend created!"
echo ""
echo "📦 Next steps:"
echo "1. npm install"
echo "2. cp .env.example .env (and fill in your credentials)"
echo "3. npm run prisma:generate"
echo "4. npm run prisma:migrate"
echo "5. npm run seed"
echo "6. npm run start:dev"
