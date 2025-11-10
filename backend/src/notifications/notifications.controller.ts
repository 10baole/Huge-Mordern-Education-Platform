import {
  Controller,
  Get,
  Patch,
  Param,
  ParseIntPipe,
  Req,
} from '@nestjs/common';
import { NotificationsService } from './notifications.service';

// --- This is an example, import your *actual* auth guard ---
import { UseGuards } from '@nestjs/common';
const JwtAuthGuard = () => UseGuards(); // Placeholder

@Controller('api/notifications')
@UseGuards(JwtAuthGuard()) // <-- Protect all routes
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  /**
   * GET /api/notifications
   * Gets the logged-in user's unread notifications
   */
  // @Get()
  // getUnread(@Req() req) {
  //   const userId = req.user.user_id; // Get ID from auth token
  //   return this.notificationsService.getUnread(userId);
  // }

  // /**
  //  * PATCH /api/notifications/:id/read
  //  * Marks one of the user's notifications as read
  //  */
  // @Patch(':id/read')
  // markAsRead(@Req() req, @Param('id', ParseIntPipe) id: number) {
  //   const userId = req.user.user_id;
  //   return this.notificationsService.markAsRead(id, userId);
  // }
}
