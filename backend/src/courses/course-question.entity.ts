import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../users/user.entity';
import { Course } from './course.entity';

@Entity({ name: 'course_question' })
export class CourseQuestion {
  @PrimaryGeneratedColumn()
  question_id: number;

  @Column('text')
  question_text: string;

  @Column('text', { nullable: true })
  answer_text: string;

  @CreateDateColumn()
  created_at: Date;

  @ManyToOne(() => User, (user) => user.questions_asked)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Course, (course) => course.questions)
  @JoinColumn({ name: 'course_id' })
  course: Course;
}
