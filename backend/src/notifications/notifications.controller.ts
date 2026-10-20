import { Controller, Get, Patch, Param, Query, UseGuards, Req } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../auth/auth.guard';
import { Request } from 'express';

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  async findAll(@Req() req: Request, @Query('cursor') cursor?: string, @Query('limit') limit?: string) {
    const userId = req.user['id'] || req.user['sub'];
    return this.notificationsService.findByUserId(userId, limit ? parseInt(limit) : 50, cursor);
  }

  @Get('unread-count')
  async getUnreadCount(@Req() req: Request) {
    const userId = req.user['id'] || req.user['sub'];
    return { count: await this.notificationsService.countUnread(userId) };
  }

  @Patch(':id/read')
  async markAsRead(@Req() req: Request, @Param('id') id: string) {
    const userId = req.user['id'] || req.user['sub'];
    await this.notificationsService.markAsRead(userId, id);
    return { success: true };
  }
}
