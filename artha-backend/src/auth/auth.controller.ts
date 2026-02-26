import { Controller, Post, Body, Get, UseGuards, Req, Put, Delete, Param } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  getProfile(@Req() req) {
    return this.authService.getProfile(req.user.userId);
  }

  @Get('all-users')
@UseGuards(JwtAuthGuard, RolesGuard)
getAllUsers() {
  return this.authService.getAllUsers();
}

@Get('users')
@Roles(Role.ADMIN) // optional but recommended
@UseGuards(JwtAuthGuard, RolesGuard)
getUsersOnly() {
  return this.authService.getUsersOnly();
}

  @Put('update')
  @UseGuards(JwtAuthGuard,RolesGuard)
  updateProfile(@Req() req, @Body() updateData: Partial<RegisterDto>) {
    return this.authService.updateProfile(req.user.userId, updateData);
  }

  @Delete('delete-user/:id')
@Roles(Role.ADMIN) // 🔐 Only ADMIN can delete
@UseGuards(JwtAuthGuard, RolesGuard)
deleteUser(@Param('id') id: string) {
  return this.authService.deleteUser(id);
}
}
