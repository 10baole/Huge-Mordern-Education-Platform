import {
  Entity,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Unique,
} from 'typeorm';
import { User } from '../users/user.entity';
import { Course } from '../courses/course.entity';

@Entity({ name: 'enrollment' })
@Unique(['user', 'course']) // Matches your 'user_course_unique'
export class Enrollment {
  @PrimaryGeneratedColumn()
  enrollment_id: number;

  @CreateDateColumn() // Automatically handles the 'enrollment_date'
  enrollment_date: Date;

  @ManyToOne(() => User, (user) => user.enrollments)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Course, (course) => course.enrollments)
  @JoinColumn({ name: 'course_id' })
  course: Course;
}
