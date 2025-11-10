import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Unique,
} from 'typeorm';
import { User } from '../users/user.entity';

export enum NotificationType {
  PURCHASE = 'mua thành công',
  FINISH_ASSIGNMENT = 'đã hoàn thành câu hỏi',
  REMIND = 'sắp đến giờ',
}

@Entity({ name: 'notification' })
export class Notification {
  @PrimaryGeneratedColumn()
  notification_id: number;

  @Column()
  content: string;

  @Column({ default: false })
  is_read: boolean;

  @Column({ nullable: true })
  link: string;

  @Column({
    type: 'enum',
    enum: NotificationType,
    nullable: true,
  })
  type: NotificationType;

  @CreateDateColumn()
  created_at: Date;

  // @ManyToOne('User', 'notifications', { onDelete: 'CASCADE' })
  // @JoinColumn({ name: 'user_id' })
  // user: any;
}
