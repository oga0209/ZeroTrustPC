import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrganizationController } from './organization.controller';
import { OrganizationService } from './organization.service';
import { Workspace } from './entities/workspace.entity';
import { Team } from './entities/team.entity';
import { WorkspaceMember } from './entities/workspace_member.entity';
import { TeamMember } from './entities/team_member.entity';
import { Project } from './entities/project.entity';
import { ProjectMember } from './entities/project_member.entity';
import { User } from '../auth/entities/user.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Workspace,
      Team,
      WorkspaceMember,
      TeamMember,
      Project,
      ProjectMember,
      User,
    ]),
  ],
  controllers: [OrganizationController],
  providers: [OrganizationService],
  exports: [TypeOrmModule],
})
export class OrganizationModule {}
