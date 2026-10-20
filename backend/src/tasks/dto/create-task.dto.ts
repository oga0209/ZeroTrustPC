export class CreateTaskDto {
  title: string;
  description?: string;
  workspaceId: string;
  projectId?: string;
  assigneeId?: string;
  parentId?: string;
  status?: 'todo' | 'in_progress' | 'review' | 'done' | 'archived';
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  dueAt?: Date;
  tagIds?: string[];
}
