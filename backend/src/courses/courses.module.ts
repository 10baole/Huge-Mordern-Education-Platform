import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Course } from './course.entity';
import { CourseQuestion } from './course-question.entity';
import { CoursesService } from './courses.service';
import { CoursesController } from './courses.controller';
import { User } from 'src/users/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Course, CourseQuestion, User])],
  controllers: [CoursesController],
  providers: [CoursesService],
})
export class CoursesModule {}
