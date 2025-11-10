import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, Unique } from 'typeorm';
import { User } from '../users/user.entity';
import { Course } from '../courses/course.entity';

@Entity({ name: 'review' })
@Unique(['user', 'course']) // Matches your 'user_course_review_unique'
export class Review {
  @PrimaryGeneratedColumn()
  review_id: number;

  @Column('int')
  rating: number;

  @Column('text', { nullable: true })
  comment: string;

  @ManyToOne(() => User, (user) => user.reviews)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Course, (course) => course.reviews)
  @JoinColumn({ name: 'course_id' })
  course: Course;
}