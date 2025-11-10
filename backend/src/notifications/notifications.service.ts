import { Injectable, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification, NotificationType } from './notification.entity';
import { UsersService } from 'src/users/users.service';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private notificationRepository: Repository<Notification>,
    @Inject(forwardRef(() => UsersService))
    private readonly usersService: UsersService,
  ) {}

  /**
   * This is the main function your other services will call.
   */
  // async create(
  //   userId: number,
  //   content: string,
  //   link: string,
  //   type: NotificationType,
  // ): Promise<Notification> {
  //   const notification = this.notificationRepository.create({
  //     user: { user_id: userId }, // Link to the user
  //     content,
  //     link,
  //     type,
  //   });
  //   return this.notificationRepository.save(notification);
  // }

  // /**
  //  * Gets all unread notifications for a user.
  //  */
  // async getUnread(userId: number): Promise<Notification[]> {
  //   return this.notificationRepository.find({
  //     where: {
  //       user: { user_id: userId },
  //       is_read: false,
  //     },
  //     order: {
  //       created_at: 'DESC', // Newest first
  //     },
  //   });
  // }

  // /**
  //  * Marks a single notification as read.
  //  */
  // async markAsRead(notificationId: number, userId: number): Promise<void> {
  //   // We check for userId to make sure a user can only read *their own* notifications
  //   const notification = await this.notificationRepository.findOneBy({
  //     notification_id: notificationId,
  //     user: { user_id: userId },
  //   });

  //   if (notification) {
  //     notification.is_read = true;
  //     await this.notificationRepository.save(notification);
  //   }
  // }
}
