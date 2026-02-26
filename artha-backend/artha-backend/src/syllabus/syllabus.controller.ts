import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Put,
} from '@nestjs/common';
import { SyllabusService } from './syllabus.service';
import { CreateSyllabusDto } from './dto/create-syllabus.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { UpdateSyllabusDto } from './dto/update-syllabus.dto';

@Controller('syllabus')
export class SyllabusController {
  constructor(private readonly service: SyllabusService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Post()
  create(@Body() dto: CreateSyllabusDto) {
    return this.service.create(dto);
  }

  
  @Get()
  findBySubject(@Query('subjectId') subjectId: string) {
    return this.service.findBySubject(subjectId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
@Put(':id')
update(
  @Param('id') id: string,
  @Body() dto: UpdateSyllabusDto,
) {
  return this.service.update(id, dto);
}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}