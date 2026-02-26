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
      latestTestScore: latestTest?.totalScore || null,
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
