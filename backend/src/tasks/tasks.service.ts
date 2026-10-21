import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from './entities/task.entity';
import { Comment } from './entities/comment.entity';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationsGateway } from '../notifications/notifications.gateway';

export interface TaskFilters {
  scope?: 'me' | 'teams' | 'combined';
  focus?: 'today' | 'week';
  userId?: string;
  workspaceId?: string;
  projectId?: string;
  status?: string;
  priority?: string;
  tag?: string;
  dueFrom?: string;
  dueTo?: string;
  q?: string;
  sort?: string;
  limit?: number;
  cursor?: string;
}

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,
    @InjectRepository(Comment)
    private readonly commentRepository: Repository<Comment>,
    private readonly notificationsService: NotificationsService,
    private readonly notificationsGateway: NotificationsGateway,
  ) {}

  async create(userId: string, dto: any): Promise<Task> {
    const task = this.taskRepository.create({
      ...dto,
      creatorId: userId,
      assigneeId: dto.assigneeId || null,
      position: 0,
    }) as unknown as Task;
    return (await this.taskRepository.save(task)) as Task;
  }

  async findAll(userId: string, filters: TaskFilters): Promise<{tasks: Task[], nextCursor: string | null}> {
    const query = this.taskRepository.createQueryBuilder('task');

    // Focus Logic
    if (filters.focus === 'today') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(today.getDate() + 1);
      query.andWhere('task.dueAt >= :today AND task.dueAt < :tomorrow', { today, tomorrow });
    } else if (filters.focus === 'week') {
      const startOfWeek = new Date();
      startOfWeek.setHours(0, 0, 0, 0);
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 7);
      query.andWhere('task.dueAt >= :startOfWeek AND task.dueAt < :endOfWeek', { startOfWeek, endOfWeek });
    }

    // Scope Logic
    if (filters.scope === 'me') {
      query.andWhere('task.assigneeId = :userId', { userId });
    } else if (filters.scope === 'teams') {
      query.andWhere(
        `task.projectId IN (
          SELECT "projectId" FROM project_members WHERE "userId" = :userId
        )`,
        { userId },
      );
    } else if (filters.scope === 'combined') {
      query.andWhere(
        `(task.assigneeId = :userId OR task.projectId IN (
          SELECT "projectId" FROM project_members WHERE "userId" = :userId
        ))`,
        { userId },
      );
    } else {
      query.andWhere('task.assigneeId = :userId', { userId });
    }

    // Join Assignee
    query.leftJoinAndSelect('task.assignee', 'assignee');

    // Other Filters
    if (filters.workspaceId) {
      query.andWhere('task.workspaceId = :workspaceId', { workspaceId: filters.workspaceId });
    }
    if (filters.projectId) {
      query.andWhere('task.projectId = :projectId', { projectId: filters.projectId });
    }
    if (filters.status) {
      query.andWhere('task.status = :status', { status: filters.status });
    }
    if (filters.priority) {
      query.andWhere('task.priority = :priority', { priority: filters.priority });
    }
    if (filters.dueFrom) {
      query.andWhere('task.dueAt >= :dueFrom', { dueFrom: filters.dueFrom });
    }
    if (filters.dueTo) {
      query.andWhere('task.dueAt <= :dueTo', { dueTo: filters.dueTo });
    }
    if (filters.q) {
      query.andWhere(
        '(task.title ILIKE :q OR task.description ILIKE :q)',
        { q: `%${filters.q}%` },
      );
    }

    const sortField = filters.sort || 'dueAt';
    query.orderBy(`task.${sortField}`, 'ASC');

    // Pagination
    const limit = filters.limit ?? 50;
    if (filters.cursor) {
      query.andWhere('task.id > :cursor', { cursor: filters.cursor });
    }

    query.take(limit + 1);

    const tasks = await query.getMany();

    const hasNextPage = tasks.length > limit;
    const resultTasks = hasNextPage ? tasks.slice(0, limit) : tasks;
    const nextCursor = hasNextPage ? resultTasks[resultTasks.length - 1].id : null;

    return { tasks: resultTasks, nextCursor };
  }

  async findOne(id: string, userId: string): Promise<Task> {
    const task = await this.taskRepository.findOne({
      where: { id, assigneeId: userId },
    });
    if (!task) throw new NotFoundException(`Task with ID ${id} not found`);
    return task;
  }

  async update(id: string, userId: string, dto: any): Promise<Task> {
    const task = await this.findOne(id, userId);
    Object.assign(task, dto);
    return (await this.taskRepository.save(task)) as Task;
  }

  async remove(id: string, userId: string): Promise<void> {
    const task = await this.findOne(id, userId);
    await this.taskRepository.softRemove(task);
  }

  async findSubTasks(parentId: string): Promise<Task[]> {
    return await this.taskRepository.find({
      where: { parentId },
    });
  }

  async moveTask(id: string, userId: string, prevId: string | null, nextId: string | null): Promise<Task> {
    const task = await this.findOne(id, userId);
    if (!task) throw new NotFoundException('Task not found');

    let newPosition: number;

    if (prevId && nextId) {
      const prevTask = await this.taskRepository.findOneBy({ id: prevId });
      const nextTask = await this.taskRepository.findOneBy({ id: nextId });
      if (!prevTask || !nextTask) throw new NotFoundException('Adjacent task not found');
      newPosition = (prevTask.position + nextTask.position) / 2;
    } else if (prevId) {
      const prevTask = await this.taskRepository.findOneBy({ id: prevId });
      if (!prevTask) throw new NotFoundException('Previous task not found');
      newPosition = prevTask.position + 1;
    } else if (nextId) {
      const nextTask = await this.taskRepository.findOneBy({ id: nextId });
      if (!nextTask) throw new NotFoundException('Next task not found');
      newPosition = nextTask.position - 1;
    } else {
      newPosition = 0;
    }

    task.position = newPosition;
    return (await this.taskRepository.save(task)) as Task;
  }

  async transferTask(taskId: string, newAssigneeId: string, actorId: string): Promise<Task> {
    const task = await this.taskRepository.findOne({ where: { id: taskId } });
    if (!task) throw new NotFoundException(`Task with ID ${taskId} not found`);

    const oldAssigneeId = task.assigneeId;
    task.assigneeId = newAssigneeId;
    const updatedTask = await this.taskRepository.save(task) as Task;

    // Send notification to the new assignee
    const notificationMsg = `Task "${task.title}" has been transferred to you.`;
    await this.notificationsService.create(
      newAssigneeId,
      'task_transfer' as any,
      task.id,
      { body: notificationMsg },
    );
    this.notificationsGateway.sendNotification(newAssigneeId, {
      type: 'task_transfer',
      taskId: task.id,
      message: notificationMsg,
    });

    return updatedTask;
  }

  async nudgeTask(taskId: string, actorId: string): Promise<void> {
    const task = await this.taskRepository.findOne({ where: { id: taskId } });
    if (!task) throw new NotFoundException(`Task with ID ${taskId} not found`);
    if (!task.assigneeId) throw new NotFoundException('Task has no assignee');
    if (task.assigneeId === actorId) throw new Error('You cannot nudge yourself');

    const notificationMsg = `Please update the status (emoji) for task: "${task.title}"`;
    await this.notificationsService.create(
      task.assigneeId,
      'task_nudge' as any,
      task.id,
      { body: notificationMsg },
    );
    this.notificationsGateway.sendNotification(task.assigneeId, {
      type: 'task_nudge',
      taskId: task.id,
      message: notificationMsg,
    });
  }

  async addComment(taskId: string, userId: string, body: string): Promise<Comment> {
    const task = await this.taskRepository.findOne({ where: { id: taskId } });
    if (!task) throw new NotFoundException(`Task with ID ${taskId} not found`);

    const comment = this.commentRepository.create({
      taskId,
      authorId: userId,
      body,
    }) as Comment;

    const savedComment = await this.commentRepository.save(comment) as Comment;

    // Notification Logic
    const mentions = body.match(/@\w+/g) || [];
    if (mentions.length > 0) {
      for (const mention of mentions) {
        const mentionedUserId = mention.substring(1); // Simplified: username as ID
        await this.notificationsService.create(
          mentionedUserId,
          'mentioned' as any,
          task.id,
          { body: `You were mentioned in task: ${task.title}` },
        );
        this.notificationsGateway.sendNotification(mentionedUserId, {
          type: 'mentioned',
          taskId: task.id,
          message: `You were mentioned in task: ${task.title}`,
        });
      }
    }

    return savedComment;
  }

  async getComments(taskId: string): Promise<Comment[]> {
    return await this.commentRepository.find({
      where: { taskId },
      order: { createdAt: 'ASC' },
    });
  }
}
