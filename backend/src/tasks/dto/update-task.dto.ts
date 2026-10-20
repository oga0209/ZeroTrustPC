export class UpdateTaskDto {
  title?: string;
  description?: string;
  assigneeId?: string;
  status?: 'todo' | 'in_progress' | 'review' | 'done' | 'archived';
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  dueAt?: Date;
  completedAt?: Date;
  position?: string;
  tagIds?: string[];
}
