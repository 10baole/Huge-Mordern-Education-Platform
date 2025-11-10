import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Unique,
} from 'typeorm';
import { User } from '../users/user.entity';
import { Lesson } from './lesson.entity';

@Entity({ name: 'lesson_progress' })
@Unique(['user', 'lesson']) // Matches your 'user_lesson_unique'
export class LessonProgress {
  @PrimaryGeneratedColumn()
  progress_id: number;

  @Column({ default: false })
  is_complete: boolean;

  @ManyToOne(() => User, (user) => user.lesson_progress)
  @JoinColumn({ name: 'user_id' })
  user: User;

  //
  // --- THIS IS THE FIX ---
  //
  @ManyToOne(() => Lesson, (lesson) => lesson.progress, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'lesson_id' })
  lesson: Lesson;
}
