import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

export enum NotificationType {
  ASSIGNED = 'assigned',
  MENTIONED = 'mentioned',
  DUE_SOON = 'due_soon',
  OVERDUE = 'overdue',
  DEPENDENCY_RESOLVED = 'dependency_resolved',
}

@Entity('notifications')
export class Notification {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column({
    type: 'varchar',
    enum: NotificationType,
  })
  type: NotificationType;

  @Column({ nullable: true })
  taskId: string | null;

  @Column({ type: 'jsonb', nullable: true })
  payload: any;

  @Column({ type: 'timestamptz', nullable: true })
  readAt: Date | null;

  @CreateDateColumn()
  createdAt: Date;
}
