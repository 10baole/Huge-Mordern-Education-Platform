import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Course, CourseStatus } from './course.entity';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { User } from 'src/users/user.entity';
import { Review } from 'src/reviews/review.entity'; // <-- 1. Import Review

@Injectable()
export class CoursesService {
  constructor(
    @InjectRepository(Course)
    private courseRepository: Repository<Course>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {} // === CREATE ===

  async create(createCourseDto: CreateCourseDto): Promise<Course> {
    const { category_id, ...rest } = createCourseDto;

    const newCourse = this.courseRepository.create({
      ...rest,
      category: { category_id: category_id },
    });

    return this.courseRepository.save(newCourse);
  } /**
   * === READ ALL (Transformed) ===
   * This function now loads all course data and transforms
   * it into the simple JSON you requested.
   */

  async findAll(): Promise<any[]> {
    // 2. Load all courses with the relations we need
    const courses = await this.courseRepository.find({
      relations: [
        'category',
        'lessons', // For counting documents
        'reviews', // For calculating rating
        'enrollments', // For counting students
      ],
      where: {
        status: CourseStatus.PUBLISHED, // Only show published courses
      },
    });

    // 3. Map the database results to your final JSON
    return courses.map((course) => {
      // 4. Calculate the computed fields
      const rating = this.calculateAverageRating(course.reviews);
      const documentCount = course.lessons ? course.lessons.length : 0;
      const enrolledCount = course.enrollments ? course.enrollments.length : 0;

      // 5. Build the final, clean JSON object
      return {
        // --- Fields from your database ---
        id: course.course_id,
        title: course.title,
        category: course.category ? course.category.name : null,
        description: course.description,
        level: course.level, // Your entity has this
        tag: course.tag, // Your entity has this

        // --- Computed Fields ---
        document: `${documentCount} tài liệu`,
        rating: rating,
        studentsEnrolled: enrolledCount,

        // --- Hard-coded Fields (as requested) ---
        mentor: 'Nguyễn Văn A', // Hard-coded
        price: 500000, // Hard-coded
        image: '/vite.svg', // Hard-coded
      };
    });
  }

  /**
   * === Helper function to calculate average rating ===
   */
  private calculateAverageRating(reviews: Review[]): number {
    if (!reviews || reviews.length === 0) {
      return 0; // Return 0 if there are no reviews
    }

    const sum = reviews.reduce((acc, review) => acc + review.rating, 0);
    const avg = sum / reviews.length;

    // Round to one decimal place (e.g., 4.8)
    return parseFloat(avg.toFixed(1));
  } // === READ ONE ===

  async findOne(id: number): Promise<Course> {
    const course = await this.courseRepository.findOne({
      where: { course_id: id }, // Load all relations for the detail view
      relations: ['category', 'lessons', 'questions', 'reviews', 'enrollments'],
    });

    if (!course) {
      throw new NotFoundException(`Course with ID "${id}" not found`);
    }
    return course;
  } // === UPDATE ===

  async update(id: number, updateCourseDto: UpdateCourseDto): Promise<Course> {
    const { category_id, ...rest } = updateCourseDto;
    const updateData: any = { ...rest };
    if (category_id) {
      updateData.category = { category_id: category_id };
    }
    const course = await this.courseRepository.preload({
      course_id: id,
      ...updateData,
    });
    if (!course) {
      throw new NotFoundException(`Course with ID "${id}" not found`);
    }
    return this.courseRepository.save(course);
  } // === DELETE ===

  async remove(id: number): Promise<void> {
    const course = await this.findOne(id);
    await this.courseRepository.remove(course);
  } // === approve the course ===

  async approve(id: number, user_id: number): Promise<void> {
    const course = await this.findOne(id);
    const user = await this.userRepository.findOne({
      where: { user_id: user_id },
    });
    // You should add a ForbiddenException here
    if (user?.role != 'admin') return;
    course.status = CourseStatus.PUBLISHED;
    await this.courseRepository.save(course);
  }
}
