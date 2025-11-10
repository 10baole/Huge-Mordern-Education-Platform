import { Course } from 'src/courses/course.entity';
import { User } from 'src/users/user.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Unique,
} from 'typeorm';

@Entity({ name: 'cart_item' })
@Unique(['user', 'course'])
export class CartItem {
  @PrimaryGeneratedColumn()
  cart_item_id: number;

  @ManyToOne(() => User, (user) => user.user_id)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Course, { eager: true }) // 'eager: true' is optional
  @JoinColumn({ name: 'course_id' })
  course: Course;
}
