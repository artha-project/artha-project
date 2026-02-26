#!/bin/bash
set -e

echo "🏗️  Building complete Artha NestJS backend..."

# TEST MODULE
cat > src/test/dto/start-test.dto.ts << 'EOF'
export class StartTestDto {
  // Empty - test starts immediately for logged in user
}
EOF

cat > src/test/dto/save-response.dto.ts << 'EOF'
import { IsString, IsNumber } from 'class-validator';

export class SaveResponseDto {
  @IsString()
  questionId: string;

  @IsNumber()
  answer: number;
}
EOF

cat > src/test/test.service.ts << 'EOF'
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TestService {
  constructor(private prisma: PrismaService) {}

  async startTest(userId: string) {
    // Check if user already has an in-progress test
    const existingTest = await this.prisma.testAttempt.findFirst({
      where: { userId, status: 'in_progress' },
    });

    if (existingTest) {
      const questions = await this.getQuestions();
      return { testId: existingTest.id, questions };
    }

    // Create new test
    const test = await this.prisma.testAttempt.create({
      data: {
        userId,
        status: 'in_progress',
        responses: {},
      },
    });

    const questions = await this.getQuestions();
    return { testId: test.id, questions };
  }

  private async getQuestions() {
    return await this.prisma.question.findMany({
      select: {
        id: true,
        section: true,
        text: true,
        options: true,
        difficulty: true,
      },
      orderBy: [{ section: 'asc' }, { difficulty: 'asc' }],
    });
  }

  async saveResponse(testId: string, userId: string, questionId: string, answer: number) {
    const test = await this.prisma.testAttempt.findFirst({
      where: { id: testId, userId, status: 'in_progress' },
    });

    if (!test) {
      throw new NotFoundException('Test not found or already completed');
    }

    const responses = (test.responses as any) || {};
    responses[questionId] = answer;

    await this.prisma.testAttempt.update({
      where: { id: testId },
      data: { responses },
    });

    return { success: true };
  }

  async submitTest(testId: string, userId: string) {
    const test = await this.prisma.testAttempt.findFirst({
      where: { id: testId, userId, status: 'in_progress' },
    });

    if (!test) {
      throw new NotFoundException('Test not found or already completed');
    }

    // Calculate scores
    const questions = await this.prisma.question.findMany();
    const responses = test.responses as any;

    const rawScores = {
      quantitative: 0,
      logical: 0,
      verbal: 0,
      personality: {},
    };

    for (const [questionId, answer] of Object.entries(responses)) {
      const question = questions.find((q) => q.id === questionId);
      if (!question) continue;

      if (question.section === 'personality') {
        rawScores.personality[questionId] = answer;
      } else if (question.correctAnswer === answer) {
        rawScores[question.section]++;
      }
    }

    // Calculate percentiles (simplified)
    const percentiles = {
      quantitative: Math.min(100, Math.round((rawScores.quantitative / 60) * 100)),
      logical: Math.min(100, Math.round((rawScores.logical / 40) * 100)),
      verbal: Math.min(100, Math.round((rawScores.verbal / 30) * 100)),
    };

    // Calculate suitability for all exams
    const exams = await this.prisma.exam.findMany({ where: { isActive: true } });
    const suitabilityScores = [];

    for (const exam of exams) {
      const weights = exam.weights as any;
      const score =
        (rawScores.quantitative / 60) * (weights.quantitative || 0.3) +
        (rawScores.logical / 40) * (weights.logical || 0.3) +
        (rawScores.verbal / 30) * (weights.verbal || 0.2);

      suitabilityScores.push({
        examId: exam.id,
        examName: exam.name,
        score: Math.round(score * 100),
        aptitude: Math.round(score * 100),
        personality: 75, // Simplified personality match
      });
    }

    // Sort by score
    suitabilityScores.sort((a, b) => b.score - a.score);

    // Update test
    await this.prisma.testAttempt.update({
      where: { id: testId },
      data: {
        status: 'completed',
        completedAt: new Date(),
        rawScores,
        percentiles,
      },
    });

    // Save top 10 suitability scores
    for (let i = 0; i < Math.min(10, suitabilityScores.length); i++) {
      await this.prisma.suitabilityScore.create({
        data: {
          testAttemptId: testId,
          examId: suitabilityScores[i].examId,
          suitabilityScore: suitabilityScores[i].score,
          rank: i + 1,
          aptitudeMatch: suitabilityScores[i].aptitude,
          personalityMatch: suitabilityScores[i].personality,
        },
      });
    }

    return {
      testId,
      rawScores,
      percentiles,
      topExams: suitabilityScores.slice(0, 10),
    };
  }

  async getTestResult(testId: string, userId: string) {
    const test = await this.prisma.testAttempt.findFirst({
      where: { id: testId, userId },
      include: {
        suitabilityScores: {
          include: { exam: true },
          orderBy: { rank: 'asc' },
        },
      },
    });

    if (!test) {
      throw new NotFoundException('Test not found');
    }

    return test;
  }
}
EOF

cat > src/test/test.controller.ts << 'EOF'
import { Controller, Post, Get, Body, Param, UseGuards, Req } from '@nestjs/common';
import { TestService } from './test.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { SaveResponseDto } from './dto/save-response.dto';

@Controller('test')
@UseGuards(JwtAuthGuard)
export class TestController {
  constructor(private testService: TestService) {}

  @Post('start')
  startTest(@Req() req) {
    return this.testService.startTest(req.user.userId);
  }

  @Post(':id/response')
  saveResponse(
    @Param('id') testId: string,
    @Req() req,
    @Body() dto: SaveResponseDto,
  ) {
    return this.testService.saveResponse(testId, req.user.userId, dto.questionId, dto.answer);
  }

  @Post(':id/submit')
  submitTest(@Param('id') testId: string, @Req() req) {
    return this.testService.submitTest(testId, req.user.userId);
  }

  @Get(':id/result')
  getResult(@Param('id') testId: string, @Req() req) {
    return this.testService.getTestResult(testId, req.user.userId);
  }
}
EOF

cat > src/test/test.module.ts << 'EOF'
import { Module } from '@nestjs/common';
import { TestService } from './test.service';
import { TestController } from './test.controller';

@Module({
  controllers: [TestController],
  providers: [TestService],
  exports: [TestService],
})
export class TestModule {}
EOF

echo "✓ Test module created"

# PAYMENT MODULE
cat > src/payment/dto/create-order.dto.ts << 'EOF'
import { IsIn } from 'class-validator';

export class CreateOrderDto {
  @IsIn(['basic', 'premium', 'mastery'])
  packageType: string;
}
EOF

cat > src/payment/dto/verify-payment.dto.ts << 'EOF'
import { IsString } from 'class-validator';

export class VerifyPaymentDto {
  @IsString()
  orderId: string;

  @IsString()
  paymentId: string;

  @IsString()
  signature: string;
}
EOF

cat > src/payment/payment.service.ts << 'EOF'
import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Razorpay from 'razorpay';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PaymentService {
  private razorpay: any;

  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
  ) {
    this.razorpay = new Razorpay({
      key_id: this.configService.get('RAZORPAY_KEY_ID'),
      key_secret: this.configService.get('RAZORPAY_KEY_SECRET'),
    });
  }

  async createOrder(userId: string, packageType: string) {
    const amounts = {
      basic: 29900,
      premium: 79900,
      mastery: 199900,
    };

    const amount = amounts[packageType];
    if (!amount) {
      throw new BadRequestException('Invalid package type');
    }

    const order = await this.razorpay.orders.create({
      amount,
      currency: 'INR',
      receipt: \`order_\${Date.now()}\`,
    });

    await this.prisma.payment.create({
      data: {
        userId,
        packageType,
        amount,
        razorpayOrderId: order.id,
        status: 'created',
      },
    });

    return {
      orderId: order.id,
      amount,
      currency: 'INR',
      key: this.configService.get('RAZORPAY_KEY_ID'),
    };
  }

  async verifyPayment(orderId: string, paymentId: string, signature: string) {
    const text = orderId + '|' + paymentId;
    const generated = crypto
      .createHmac('sha256', this.configService.get('RAZORPAY_KEY_SECRET'))
      .update(text)
      .digest('hex');

    if (generated !== signature) {
      throw new BadRequestException('Invalid signature');
    }

    const payment = await this.prisma.payment.findUnique({
      where: { razorpayOrderId: orderId },
    });

    if (!payment) {
      throw new BadRequestException('Payment not found');
    }

    // Update payment
    await this.prisma.payment.update({
      where: { id: payment.id },
      data: {
        razorpayPaymentId: paymentId,
        razorpaySignature: signature,
        status: 'success',
      },
    });

    // Create/update subscription
    const endDate = new Date();
    endDate.setFullYear(endDate.getFullYear() + 1);

    const sessionCounts = {
      basic: { coaching: 0, mental: 0 },
      premium: { coaching: 1, mental: 1 },
      mastery: { coaching: 4, mental: 1 },
    };

    await this.prisma.subscription.create({
      data: {
        userId: payment.userId,
        packageType: payment.packageType,
        hasReportAccess: true,
        hasCoaching: payment.packageType !== 'basic',
        hasMentalHealth: payment.packageType !== 'basic',
        coachingSessions: sessionCounts[payment.packageType].coaching,
        mentalHealthSessions: sessionCounts[payment.packageType].mental,
        endDate,
      },
    });

    return { success: true, message: 'Payment verified successfully' };
  }

  async getUserPayments(userId: string) {
    return await this.prisma.payment.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }
}
EOF

cat > src/payment/payment.controller.ts << 'EOF'
import { Controller, Post, Get, Body, UseGuards, Req } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateOrderDto } from './dto/create-order.dto';
import { VerifyPaymentDto } from './dto/verify-payment.dto';

@Controller('payment')
@UseGuards(JwtAuthGuard)
export class PaymentController {
  constructor(private paymentService: PaymentService) {}

  @Post('create-order')
  createOrder(@Req() req, @Body() dto: CreateOrderDto) {
    return this.paymentService.createOrder(req.user.userId, dto.packageType);
  }

  @Post('verify')
  verifyPayment(@Body() dto: VerifyPaymentDto) {
    return this.paymentService.verifyPayment(dto.orderId, dto.paymentId, dto.signature);
  }

  @Get('history')
  getPaymentHistory(@Req() req) {
    return this.paymentService.getUserPayments(req.user.userId);
  }
}
EOF

cat > src/payment/payment.module.ts << 'EOF'
import { Module } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { PaymentController } from './payment.controller';

@Module({
  controllers: [PaymentController],
  providers: [PaymentService],
  exports: [PaymentService],
})
export class PaymentModule {}
EOF

echo "✓ Payment module created"
