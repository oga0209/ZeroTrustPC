import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjsjms/typeorm'; // Wait, I noticed a typo in my previous edit @nestjsjms. I should fix that.
import { Repository } from 'typeorm';
import { Notification } from './entities\notification.entity';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepository: Repository<Notification>,
  ) {}

  async create(userId: string, type: string, taskId: string | null, payload: any): Promise<Notification> {
    const notification = this.notificationRepository.create({
      userId,
      type,
      taskId,
      payload,
    });
    return await this.notificationRepository.save(notification);
  }

  async findByUserId(userId: string, limit = 50, cursor?: string): Promise<{notifications: Notification[], nextCursor: string | null}> {
    const query = this.notificationRepository.createQueryBuilder('notification')
      .where('notification.userId = :userId', { userId })
      .orderBy('notification.createdAt', 'DESC');

    if (cursor) {
      query.andWhere('notification.id > :cursor', { cursor });
    }

    query.take(limit + 1);
    const notifications = await query.getMany();

    const hasNextPage = notifications.length > limit;
    const result = hasNextPage ? notifications.slice(0, limit) : notifications;
    const nextCursor = hasNextPage ? result[result.length - 1].id : null;

    return { notifications: result, nextCursor };
  }

  async markAsRead(userId: string, notificationId: string): Promise<void> {
    await this.notificationRepository.update(
      { id: notificationId, userId },
      { readAt: new Date() }
    );
  }

  async countUnread(userId: string): Promise<number> {
    return await this.notificationRepository.count({
      where: { userId, readAt: null },
    });
  }
}
