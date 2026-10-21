import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, OneToMany } from 'typeorm';
import { WorkspaceMember } from '../../organization/entities/workspace_member.entity';
import { TeamMember } from '../../organization/entities/team_member.entity';
import { ProjectMember } from '../../organization/entities/project_member.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  @Column({ type: 'varchar', nullable: true })
  password: string;

  @Column({ type: 'varchar', length: 20 })
  authProvider: string; // password, google, apple

  @Column({ type: 'varchar', length: 10, default: 'ja' })
  locale: string;

  @Column({ type: 'varchar', length: 50, default: 'Asia/Tokyo' })
  timeZone: string;

  @Column({ type: 'varchar', length: 20, default: 'user' })
  role: string; // admin, user

  @CreateDateColumn({ name: 'createdAt' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updatedAt' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deletedAt' })
  deletedAt: Date | null;

  @OneToMany(() => WorkspaceMember, (wm) => wm.user)
  workspaceMembers: WorkspaceMember[];

  @OneToMany(() => TeamMember, (tm) => tm.user)
  teamMembers: TeamMember[];

  @OneToMany(() => ProjectMember, (pm) => pm.user)
  projectMembers: ProjectMember[];
}
