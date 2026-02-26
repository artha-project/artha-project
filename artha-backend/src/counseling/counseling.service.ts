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
