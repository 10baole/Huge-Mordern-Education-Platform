import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  HttpCode,
} from '@nestjs/common';
import { CoursesService } from './courses.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';

@Controller('api/courses')
export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  // === CREATE ===
  @Post()
  create(@Body() createCourseDto: CreateCourseDto) {
    return this.coursesService.create(createCourseDto);
  }

  // === READ ALL ===
  @Get()
  findAll() {
    return this.coursesService.findAll();
  }

  // === READ ONE ===
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.coursesService.findOne(id);
  }

  // === UPDATE ===
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCourseDto: UpdateCourseDto,
  ) {
    return this.coursesService.update(id, updateCourseDto);
  }

  // === DELETE ===
  @Delete(':id')
  @HttpCode(204) // Standard for "No Content" on successful delete
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.coursesService.remove(id);
  }

  // === approve ===
  @Patch('/approve/:id/:adminId') // <-- The admin's ID is now in the URL
  @HttpCode(204) // Sets the successful response code to "204 No Content"
  approveCourse(
    @Param('id', ParseIntPipe) id: number, // Gets the course ID
    @Param('adminId', ParseIntPipe) adminId: number, // Gets the admin's ID
  ) {
    // Call the service with both IDs
    return this.coursesService.approve(id, adminId);
  }
}
