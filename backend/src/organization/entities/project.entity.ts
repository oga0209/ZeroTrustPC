import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Team } from './team.entity';
import { Workspace } from './workspace.entity';
import { ProjectMember } from './project_member.entity';

@Entity('projects')
export class Project {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'uuid' })
  teamId: string;

  @Column({ type: 'uuid' })
  workspaceId: string; // RLS用に非正規化

  @Column({ type: 'varchar', length: 20, default: 'active' })
  status: string; // active, archived

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date | null;

  @ManyToOne(() => Team, (team) => team.projects)
  @JoinColumn({ name: 'teamId' })
  team: Team;

  @ManyToOne(() => Workspace)
  @JoinColumn({ name: 'workspaceId' })
  workspace: Workspace;

  @OneToMany(() => ProjectMember, (pm) => pm.project)
  members: ProjectMember[];
}
