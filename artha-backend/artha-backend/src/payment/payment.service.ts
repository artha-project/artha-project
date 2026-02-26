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
    const keyId = this.configService.get('RAZORPAY_KEY_ID');
    const keySecret = this.configService.get('RAZORPAY_KEY_SECRET');

    if (keyId && keySecret) {
      this.razorpay = new Razorpay({
        key_id: keyId,
        key_secret: keySecret,
      });
    } else {
      console.warn('⚠️ Razorpay keys are missing. Payment features will be disabled.');
      this.razorpay = null;
    }
  }

  async createOrder(userId: string, packageType: string) {
    if (!this.razorpay) {
      throw new BadRequestException('Razorpay is not configured. Please check your environment variables.');
    }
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
      receipt: `order_${Date.now()}`,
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
    if (!this.razorpay) {
      throw new BadRequestException('Razorpay is not configured. Please check your environment variables.');
    }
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
