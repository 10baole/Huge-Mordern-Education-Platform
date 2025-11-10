import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { User } from '../users/user.entity';
import { Category } from '../categories/category.entity';
import { Lesson } from '../lessons/lesson.entity';
import { Enrollment } from '../enrollments/enrollment.entity';
import { Review } from '../reviews/review.entity';
import { CourseQuestion } from './course-question.entity';

export enum CourseStatus {
  PENDING = 'pending',
  PUBLISHED = 'published',
  REJECTED = 'rejected',
}

export enum CourseLevel {
  BASIC = 'Cơ bản',
  INTERMEDIATE = 'Trung cấp',
  ADVANCED = 'thi THPT',
}

@Entity({ name: 'course' })
export class Course {
  @PrimaryGeneratedColumn()
  course_id: number;

  @Column()
  title: string;

  @Column('text', { nullable: true })
  description: string;

  @Column({ nullable: true })
  thumbnail_url: string;

  @Column({ type: 'enum', enum: CourseStatus, default: CourseStatus.PENDING })
  status: CourseStatus;

  @Column({ nullable: true })
  tag: string;

  @Column({ type: 'enum', enum: CourseLevel })
  level: CourseLevel;

  @ManyToOne(() => Category, (category) => category.courses)
  @JoinColumn({ name: 'category_id' })
  category: Category;

  @OneToMany(() => Lesson, (lesson) => lesson.course)
  lessons: Lesson[];

  @OneToMany(() => Enrollment, (enrollment) => enrollment.course)
  enrollments: Enrollment[];

  @OneToMany(() => Review, (review) => review.course)
  reviews: Review[];

  @OneToMany(() => CourseQuestion, (question) => question.course)
  questions: CourseQuestion[];

  @Column({ nullable: false })
  price: number;
}
