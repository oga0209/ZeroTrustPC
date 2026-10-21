import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Project } from './entities/project.entity';
import { Team } from './entities/team.entity';
import { Workspace } from './entities/workspace.entity';
import { TeamMember } from './entities/team_member.entity';
import { WorkspaceMember } from './entities/workspace_member.entity';
import { ProjectMember } from './entities/project_member.entity';
import { CreateWorkspaceDto } from './dto/create-workspace.dto';
import { User } from '../auth/entities/user.entity';

@Injectable()
export class OrganizationService {
  constructor(
    @InjectRepository(Workspace)
    private readonly workspaceRepository: Repository<Workspace>,
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
    @InjectRepository(Team)
    private readonly teamRepository: Repository<Team>,
    @InjectRepository(TeamMember)
    private readonly teamMemberRepository: Repository<TeamMember>,
    @InjectRepository(WorkspaceMember)
    private readonly workspaceMemberRepository: Repository<WorkspaceMember>,
    @InjectRepository(ProjectMember)
    private readonly projectMemberRepository: Repository<ProjectMember>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async createWorkspace(createWorkspaceDto: CreateWorkspaceDto, ownerId: string): Promise<Workspace> {
    const workspace = this.workspaceRepository.create({
      ...createWorkspaceDto,
      ownerId,
    });
    return (await this.workspaceRepository.save(workspace)) as Workspace;
  }

  async getWorkspace(id: string): Promise<Workspace> {
    const workspace = await this.workspaceRepository.findOneBy({ id });
    if (!workspace) throw new NotFoundException('Workspace not found');
    return workspace;
  }

  async getUserWorkspaces(userId: string): Promise<Workspace[]> {
    return this.workspaceRepository.find({ where: { ownerId: userId } });
  }

  async createProject(workspaceId: string, name: string, description: string, teamId?: string): Promise<Project> {
    const project = this.projectRepository.create({
      name,
      description,
      workspaceId,
      teamId,
    } as unknown as Project);
    return (await this.projectRepository.save(project)) as Project;
  }

  async getProjectsByWorkspace(workspaceId: string): Promise<Project[]> {
    return this.projectRepository.find({ where: { workspaceId } });
  }

  async createTeam(workspaceId: string, name: string): Promise<Team> {
    const team = this.teamRepository.create({
      name,
      workspaceId,
    } as unknown as Team);
    return (await this.teamRepository.save(team)) as Team;
  }

  async getTeamsByWorkspace(workspaceId: string): Promise<Team[]> {
    return this.teamRepository.find({ where: { workspaceId } });
  }

  async getTeamMembers(teamId: string): Promise<any[]> {
    const members = await this.teamMemberRepository.find({
      where: { teamId },
      relations: ['user'],
    });
    return members.map((m) => m.user);
  }

  async getWorkspaceMembers(workspaceId: string): Promise<WorkspaceMember[]> {
    const workspace = await this.getWorkspace(workspaceId);
    return this.workspaceMemberRepository.find({
      where: { workspaceId: workspace.id },
      relations: ['user'],
    });
  }

  async addMemberToWorkspace(workspaceId: string, email: string, role: string = 'member'): Promise<WorkspaceMember> {
    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) throw new NotFoundException(`User with email ${email} not found`);

    await this.getWorkspace(workspaceId);
    const member = this.workspaceMemberRepository.create({
      workspaceId,
      userId: user.id,
      role,
    });
    return (await this.workspaceMemberRepository.save(member)) as WorkspaceMember;
  }

  async addMemberToTeam(teamId: string, email: string): Promise<TeamMember> {
    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) throw new NotFoundException(`User with email ${email} not found`);

    const team = await this.teamRepository.findOne({ where: { id: teamId } });
    if (!team) throw new NotFoundException('Team not found');

    const member = this.teamMemberRepository.create({
      teamId,
      userId: user.id,
    });
    return (await this.teamMemberRepository.save(member)) as TeamMember;
  }

  async updateMemberRole(workspaceId: string, userId: string, role: string): Promise<WorkspaceMember> {
    const member = await this.workspaceMemberRepository.findOne({
      where: { workspaceId, userId },
    });
    if (!member) throw new NotFoundException('Workspace member not found');
    member.role = role;
    return (await this.workspaceMemberRepository.save(member)) as WorkspaceMember;
  }
}
