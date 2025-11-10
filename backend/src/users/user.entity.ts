import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  BeforeInsert,
} from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Course } from '../courses/course.entity';
import { Enrollment } from '../enrollments/enrollment.entity';
import { Review } from '../reviews/review.entity';
import { LessonProgress } from '../lessons/lesson-progress.entity';
import { CourseQuestion } from '../courses/course-question.entity';
import { CartItem } from 'src/carts/cart-item.entity';

export enum UserRole {
  STUDENT = 'student',
  INSTRUCTOR = 'instructor',
  ADMIN = 'admin',
}

@Entity({ name: 'user' }) // Matches your table name
export class User {
  @PrimaryGeneratedColumn()
  user_id: number;

  @Column()
  name: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password_hash: string;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.STUDENT })
  role: UserRole;

  // --- Helper for hashing password ---
  @BeforeInsert()
  async hashPassword() {
    this.password_hash = await bcrypt.hash(this.password_hash, 10);
  }

  // --- Helper for checking password ---
  async validatePassword(password: string): Promise<boolean> {
    return bcrypt.compare(password, this.password_hash);
  }

  // --- Relationships ---

  @OneToMany(() => Enrollment, (enrollment) => enrollment.user)
  enrollments: Enrollment[];

  @OneToMany(() => Review, (review) => review.user)
  reviews: Review[];

  @OneToMany(() => LessonProgress, (progress) => progress.user)
  lesson_progress: LessonProgress[];

  @OneToMany(() => CourseQuestion, (question) => question.user)
  questions_asked: CourseQuestion[];

  @OneToMany(() => CartItem, (item) => item.user)
  cart_items: CartItem[];

  // @OneToMany(() => Notification, (notification) => notification.user, {
  //   cascade: true,
  // })
  // notifications: Notification[];
}
