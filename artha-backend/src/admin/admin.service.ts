import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getAllUsers() {
    return this.prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async getAllSubscriptions() {
    return this.prisma.subscription.findMany({
      include: { user: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getAllTests() {
    return this.prisma.testAttempt.findMany({
      include: { user: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getUserById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      include: {
        subscriptions: true,
        testAttempts: true,
      },
    });
  }
}