import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { Course } from '../courses/course.entity';
import { LessonProgress } from './lesson-progress.entity';

export enum ContentType {
  VIDEO = 'video',
  TEXT = 'text',
  QUIZ = 'quiz',
}

@Entity({ name: 'lesson' })
export class Lesson {
  @PrimaryGeneratedColumn()
  lesson_id: number;

  @Column()
  title: string;

  @Column({ nullable: true })
  video_url: string;

  @Column({ type: 'enum', enum: ContentType })
  content_type: ContentType;

  @Column()
  order: number;

  // --- Relationships ---
  @ManyToOne(() => Course, (course) => course.lessons)
  @JoinColumn({ name: 'course_id' }) // Links to the Course table
  course: Course;

  @OneToMany(() => LessonProgress, (progress) => progress.lesson)
  progress: LessonProgress[];
}
