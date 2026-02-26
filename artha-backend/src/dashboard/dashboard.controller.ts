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
