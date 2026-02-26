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
