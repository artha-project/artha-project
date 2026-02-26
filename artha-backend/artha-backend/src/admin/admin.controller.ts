import { Controller, Get, UseGuards, Param } from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('users')
  getAllUsers() {
    return this.adminService.getAllUsers();
  }

  @Get('subscriptions')
  getAllSubscriptions() {
    return this.adminService.getAllSubscriptions();
  }

  @Get('tests')
  getAllTests() {
    return this.adminService.getAllTests();
  }

  @Get('user/:id')
  getSingleUser(@Param('id') id: string) {
    return this.adminService.getUserById(id);
  }
}