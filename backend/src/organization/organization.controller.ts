import { Controller, Get, Post, Body, Param, UseGuards, Request, Patch } from '@nestjs/common';
import { OrganizationService } from './organization.service';
import { JwtAuthGuard } from '../auth/auth.guard';
import { CreateWorkspaceDto } from './dto/create-workspace.dto';

@Controller('organization')
@UseGuards(JwtAuthGuard)
export class OrganizationController {
  constructor(private readonly orgService: OrganizationService) {}

  @Get('workspaces')
  async getUserWorkspaces(@Request() req: any) {
    const userId = req.user.id;
    return this.orgService.getUserWorkspaces(userId);
  }

  @Post('workspaces')
  async createWorkspace(@Body() createWorkspaceDto: CreateWorkspaceDto, @Request() req: any) {
    // 認証済みのユーザーIDをオーナーとして設定
    const ownerId = req.user.id;
    return this.orgService.createWorkspace(createWorkspaceDto, ownerId);
  }

  @Get('workspaces/:id')
  async getWorkspace(@Param('id') id: string) {
    return this.orgService.getWorkspace(id);
  }

  @Post('projects')
  async createProject(
    @Body() body: { workspaceId: string; name: string; description: string; teamId?: string },
  ) {
    return this.orgService.createProject(
      body.workspaceId,
      body.name,
      body.description,
      body.teamId,
    );
  }

  @Get('workspaces/:id/projects')
  async getProjects(@Param('id') id: string) {
    return this.orgService.getProjectsByWorkspace(id);
  }

  @Post('teams')
  async createTeam(
    @Body() body: { workspaceId: string; name: string },
    @Request() req: any,
  ) {
    // 実装上, ここは認証ユーザーの権限チェックが必要
    return this.orgService.createTeam(body.workspaceId, body.name);
  }

  @Get('workspaces/:id/teams')
  async getTeamsByWorkspace(@Param('id') id: string) {
    return this.orgService.getTeamsByWorkspace(id);
  }

  @Get('teams/:id/members')
  async getTeamMembers(@Param('id') id: string) {
    return this.orgService.getTeamMembers(id);
  }

  @Get('workspaces/:id/members')
  async getWorkspaceMembers(@Param('id') workspaceId: string) {
    return this.orgService.getWorkspaceMembers(workspaceId);
  }

  @Post('workspaces/:id/members')
  async addMemberToWorkspace(
    @Param('id') workspaceId: string,
    @Body() body: { email: string; role?: string },
  ) {
    return this.orgService.addMemberToWorkspace(workspaceId, body.email, body.role);
  }

  @Post('teams/:id/members')
  async addMemberToTeam(
    @Param('id') teamId: string,
    @Body() body: { email: string },
  ) {
    return this.orgService.addMemberToTeam(teamId, body.email);
  }

  @Patch('workspaces/:id/members/:userId')
  async updateMemberRole(
    @Param('id') workspaceId: string,
    @Param('userId') userId: string,
    @Body() body: { role: string },
  ) {
    return this.orgService.updateMemberRole(workspaceId, userId, body.role);
  }
}
