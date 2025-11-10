import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/users/user.entity';
import { Course } from 'src/courses/course.entity';
import { CourseQuestion } from 'src/courses/course-question.entity';
import { Category } from 'src/categories/category.entity';
import { Lesson } from 'src/lessons/lesson.entity';
import { LessonProgress } from 'src/lessons/lesson-progress.entity';
import { Enrollment } from 'src/enrollments/enrollment.entity';
import { Review } from 'src/reviews/review.entity';
import { Notification } from 'src/notifications/notification.entity';
import { CartItem } from 'src/carts/cart-item.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Course,
      CourseQuestion,
      Category,
      Lesson,
      LessonProgress,
      Enrollment,
      Review,
      Notification,
      CartItem,
    ]),
  ],
  exports: [TypeOrmModule],
})
export class SharedModule {}
