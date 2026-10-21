import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, Index, OneToMany, ManyToOne, JoinColumn } from 'typeorm';
import { Comment } from './comment.entity';
import { User } from '../../auth/entities/user.entity';

@Entity('tasks')
@Index('idx_tasks_unified', ['assigneeId', 'status', 'dueAt'], { where: '"deletedAt" IS NULL' })
@Index('idx_tasks_workspace_project', ['workspaceId', 'projectId'])
@Index('idx_tasks_parent', ['parentId'])
export class Task {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'workspaceId' })
  workspaceId: string;

  @Column({ type: 'uuid', name: 'projectId', nullable: true })
  projectId: string | null;

  @Column({ type: 'uuid', name: 'creatorId' })
  creatorId: string;

  @Column({ type: 'uuid', name: 'assigneeId', nullable: true })
  assigneeId: string | null;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'assigneeId' })
  assignee: User | null;

  @Column({ type: 'uuid', name: 'parentId', nullable: true })
  parentId: string | null;

  @Column({ type: 'varchar', length: 500 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'varchar', length: 20 })
  status: string;

  @Column({ type: 'varchar', length: 20 })
  priority: string;

  @Column({ type: 'varchar', length: 10, nullable: true })
  mood: string | null; // 😊, 😟, 🤒

  @Column({ type: 'timestamptz', nullable: true, name: 'dueAt' })
  dueAt: Date | null;

  @Column({ type: 'timestamptz', nullable: true, name: 'completedAt' })
  completedAt: Date | null;

  @CreateDateColumn({ name: 'createdAt' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updatedAt' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deletedAt' })
  deletedAt: Date | null;

  @Column({ type: 'numeric', precision: 20, scale: 10, default: 0 })
  position: number;

  @OneToMany(() => Comment, (comment) => comment.task)
  comments: Comment[];
}
