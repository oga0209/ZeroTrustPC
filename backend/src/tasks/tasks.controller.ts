import { Controller, Get, Post, Body, Put, Param, Delete, Query, UseGuards, Req, Patch } from '@nestjs/common';
import { TasksService, TaskFilters } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { JwtAuthGuard } from '../auth/auth.guard';
import { Request } from 'express';

@Controller('tasks')
@UseGuards(JwtAuthGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  async create(@Req() req: Request, @Body() createTaskDto: any) {
    const userId = req.user['id'] || req.user['sub'];
    return this.tasksService.create(userId, createTaskDto);
  }

  @Get()
  async findAll(@Req() req: Request, @Query() filters: TaskFilters) {
    const userId = req.user['id'] || req.user['sub'];
    return this.tasksService.findAll(userId, filters);
  }

  @Get(':id')
  async findOne(@Req() req: Request, @Param('id') id: string) {
    const userId = req.user['id'] || req.user['sub'];
    return this.tasksService.findOne(id, userId);
  }

  @Put(':id')
  async update(@Req() req: Request, @Param('id') id: string, @Body() updateTaskDto: any) {
    const userId = req.user['id'] || req.user['sub'];
    return this.tasksService.update(id, userId, updateTaskDto);
  }

  @Delete(':id')
  async remove(@Req() req: Request, @Param('id') id: string) {
    const userId = req.user['id'] || req.user['sub'];
    return this.tasksService.remove(id, userId);
  }

  @Patch(':id/move')
  async move(@Req() req: Request, @Param('id') id: string, @Body() body: { prevId?: string; nextId?: string }) {
    const userId = req.user['id'] || req.user['sub'];
    return this.tasksService.moveTask(id, userId, body.prevId, body.nextId);
  }

  @Patch(':id/transfer')
  async transfer(@Req() req: Request, @Param('id') id: string, @Body() body: { assigneeId: string }) {
    const userId = req.user['id'] || req.user['sub'];
    return this.tasksService.transferTask(id, body.assigneeId, userId);
  }

  @Patch(':id/nudge')
  async nudge(@Req() req: Request, @Param('id') id: string) {
    const userId = req.user['id'] || req.user['sub'];
    await this.tasksService.nudgeTask(id, userId);
    return { success: true };
  }

  @Post(':id/comments')
  async addComment(@Req() req: Request, @Param('id') id: string, @Body() body: { text: string }) {
    const userId = req.user['id'] || req.user['sub'];
    return this.tasksService.addComment(id, userId, body.text);
  }

  @Get(':id/comments')
  async getComments(@Param('id') id: string) {
    return this.tasksService.getComments(id);
  }

  @Get('parent/:id')
  async findSubTasks(@Param('id') id: string) {
    return this.tasksService.findSubTasks(id);
  }
}
