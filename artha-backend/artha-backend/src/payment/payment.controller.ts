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
