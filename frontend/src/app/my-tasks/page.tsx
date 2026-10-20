'use client';

import React, { useState, useEffect } from 'react';
import TaskList from '@/components/tasks/TaskList';
import TaskCreateModal from '@/components/tasks/TaskCreateModal';
import TaskDetailDrawer from '@/components/tasks/TaskDetailDrawer';
import { useTasks, TaskFilters } from '@/hooks/useTasks';
import { KanbanBoard } from '@/components/tasks/KanbanBoard';
import { useTeams } from '@/hooks/useTeams';
import TeamSelector from '@/components/organization/TeamSelector';
import MemberTabs from '@/components/organization/MemberTabs';

export default function MyTasksPage() {
  const {
    tasks,
    isLoading: isTasksLoading,
    error,
    fetchTasks,
    toggleTaskCompletion,
  } = useTasks();

  const {
    teams,
    members,
    isLoading: isTeamsLoading,
    fetchTeams,
    fetchTeamMembers,
  } = useTeams();

  // For demonstration, we use a dummy workspace ID.
  // In a real app, this would be retrieved from auth context or a URL parameter.
  const [workspaceId] = useState<string>('dummy-workspace-id');

  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);

  const [viewMode, setViewMode] = useState<'list' | 'board'>('list');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  // 1. Fetch teams when workspaceId is available
  useEffect(() => {
    if (workspaceId) {
      fetchTeams(workspaceId);
    }
  }, [workspaceId, fetchTeams]);

  // 2. Fetch members when team is selected
  useEffect(() => {
    if (selectedTeamId) {
      fetchTeamMembers(selectedTeamId);
      // When team changes, reset selected member to "All Members" (null)
      setSelectedMemberId(null);
    }
  }, [selectedTeamId, fetchTeamMembers]);

  // 3. Fetch tasks.
  // Left pane: personal tasks (scope: 'me')
  // Right pane: team member tasks (scope: 'teams', assigneeId: selectedMemberId)
  useEffect(() => {
    // For the purpose of this demo, we are essentially always in a 'combined' or 'teams' context
    // but we will simulate the split view by fetching 'teams' scope for the right pane.
    // In a real implementation, we might want two separate fetch calls or a smarter backend.
    fetchTasks({ scope: 'combined' });
  }, [fetchTasks]);

  // Filter tasks for the UI based on panes
  // Left Pane: My own tasks
  const personalTasks = tasks.filter(t => t.assigneeId === 'current-user-id'); // Dummy ID logic

  // Right Pane: Team member tasks
  const teamTasks = selectedMemberId
    ? tasks.filter(t => t.assigneeId === selectedMemberId)
    : tasks.filter(t => t.workspaceId === workspaceId); // Or all tasks in the team/workspace

  const handleCreateTask = async (taskData: any) => {
    try {
      const res = await fetch('/api/v1/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...taskData }),
      });
      if (!res.ok) throw new Error('Failed to create task');
      await fetchTasks({ scope: 'combined' });
    } catch (error) {
      console.error('Failed to create task:', error);
    }
  };

  const handleUpdateTask = async (updatedTask: any) => {
    if (!selectedTaskId) return;
    try {
      const res = await fetch(`/api/v1/tasks/${selectedTaskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedTask),
      });
      if (!res.ok) throw new Error('Failed to update task');
      await fetchTasks({ scope: 'combined' });
    } catch (error) {
      console.error('Failed to update task:', error);
    }
  };

  const selectedTask = tasks.find(t => t.id === selectedTaskId);

  if (isTasksLoading && isTeamsLoading) {
    return <div className="flex items-center justify-center h-screen text-gray-500">Loading...</div>;
  }

  if (error) {
    return <div className="flex items-center justify-center h-screen text-red-500">Error: {error.message}</div>;
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50 overflow-hidden">
      {/* Header */}
      <div className="h-16 px-6 flex justify-between items-center bg-white border-b shrink-0">
        <div className="flex gap-4 items-center">
          <h1 className="text-2xl font-bold">My Tasks</h1>
          <div className="flex bg-gray-100 p-1 rounded-lg">
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1 text-sm rounded-md transition-all ${viewMode === 'list' ? 'bg-white shadow-sm font-medium' : 'text-gray-500 hover:text-gray-700'}`}
            >
              List
            </button>
            <button
              onClick={() => setViewMode('board')}
              className={`px-3 py-1 text-sm rounded-md transition-all ${viewMode === 'board' ? 'bg-white shadow-sm font-medium' : 'text-gray-500 hover:text-gray-700'}`}
            >
              Board
            </button>
          </div>
        </div>

        <div className="flex gap-3 items-center">
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
          >
            + New Task
          </button>
        </div>
      </div>

      {/* Main Split View */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Pane: Personal Tasks */}
        <div className="w-1/2 border-r flex flex-col bg-white overflow-hidden">
          <div className="px-6 py-3 border-b bg-gray-50/50">
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Personal Tasks</h2>
          </div>
          <div className="flex-1 overflow-y-auto p-6">
            {viewMode === 'list' ? (
              <TaskList
                tasks={personalTasks}
                onTaskClick={(id) => setSelectedTaskId(id)}
                onToggleComplete={toggleTaskCompletion}
                onCreateClick={() => setIsModalOpen(true)}
              />
            ) : (
              <KanbanBoard tasks={personalTasks} />
            )}
          </div>
        </div>

        {/* Right Pane: Team Workspace */}
        <div className="w-1/2 flex flex-col bg-white overflow-hidden">
          <div className="px-6 py-3 border-b bg-gray-50/50">
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Team Workspace</h2>
          </div>

          {/* Team Selector & Member Tabs */}
          <div className="px-6 py-4 border-b shrink-0 bg-white">
            <TeamSelector
              teams={teams}
              selectedTeamId={selectedTeamId}
              onTeamSelect={setSelectedTeamId}
              isLoading={isTeamsLoading}
            />
            <div className="mt-4">
              <MemberTabs
                members={members}
                selectedMemberId={selectedMemberId}
                onMemberSelect={setSelectedMemberId}
                isLoading={isTeamsLoading}
              />
            </div>
          </div>

          {/* Member Task Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {teamTasks.length > 0 ? (
              viewMode === 'list' ? (
                <TaskList
                  tasks={teamTasks}
                  onTaskClick={(id) => setSelectedTaskId(id)}
                  onToggleComplete={toggleTaskCompletion}
                  onCreateClick={() => setIsModalOpen(true)}
                />
              ) : (
                <KanbanBoard tasks={teamTasks} />
              )
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-gray-400 space-y-2">
                <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.996-2.001V7a2 2 0 00-2-2H5a2 2 0 00-2 2v11a2 2 0 002 2H5" />
                </svg>
                <p>Select a team and member to view their tasks.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <TaskCreateModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreate={handleCreateTask}
      />

      <TaskDetailDrawer
        isOpen={!!selectedTaskId}
        task={selectedTask}
        onClose={() => setSelectedTaskId(null)}
        onSave={handleUpdateTask}
      />
    </div>
  );
}
