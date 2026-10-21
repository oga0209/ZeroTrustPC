'use client';

import React, { useEffect, useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTasks } from '@/hooks/useTasks';
import { useAuth } from '@/hooks/useAuth';
import TaskList from '@/components/tasks/TaskList';
import TaskCreateModal from '@/components/tasks/TaskCreateModal';
import TaskDetailDrawer from '@/components/tasks/TaskDetailDrawer';
import KanbanBoard from '@/components/tasks/KanbanBoard';
import TaskSearch from '@/components/tasks/TaskSearch';
import { Calendar, Clock, AlertCircle, LayoutList, LayoutGrid } from 'lucide-react';
import { apiRequest } from '@/lib/api';
import { useTeams } from '@/hooks/useTeams';

export default function MyTasksPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const { fetchTasks, tasks, isLoading: isTasksLoading, error, updateTask, transferTask, nudgeTask, createTask } = useTasks();
  const { teams, members, isLoading: isTeamsLoading, fetchTeams, fetchTeamMembers } = useTeams();

  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [isWorkspaceLoading, setIsWorkspaceLoading] = useState(true);
  const [todayTasks, setTodayTasks] = useState<any[]>([]);
  const [weekTasks, setWeekTasks] = useState<any[]>([]);
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  // 1. Fetch Workspace ID as soon as user is loaded
  useEffect(() => {
    const fetchWorkspace = async () => {
      if (user) {
        try {
          const workspaces = await apiRequest<any[]>('/organization/workspaces');
          if (workspaces && workspaces.length > 0) {
            setWorkspaceId(workspaces[0].id);
          }
        } catch (err) {
          console.error('Failed to fetch workspace:', err);
        } finally {
          setIsWorkspaceLoading(false);
        }
      }
    };
    fetchWorkspace();
  }, [user]);

  // 2. Fetch teams when workspaceId is available
  useEffect(() => {
    if (workspaceId) {
      fetchTeams(workspaceId);
    }
  }, [workspaceId, fetchTeams]);

  // 3. Fetch members when team is selected
  useEffect(() => {
    if (selectedTeamId) {
      fetchTeamMembers(selectedTeamId);
      setSelectedMemberId(null);
    }
  }, [selectedTeamId, fetchTeamMembers]);

  // 4. Fetch tasks
  const loadAllTasks = useCallback(async () => {
    if (!workspaceId) return;
    try {
      const [todayData, weekData] = await Promise.all([
        fetchTasks({ focus: 'today', scope: 'combined' }),
        fetchTasks({ focus: 'week', scope: 'combined' }),
      ]);
      setTodayTasks(todayData);
      setWeekTasks(weekData);
    } catch (err) {
      console.error('Failed to load focus views:', err);
    }
  }, [fetchTasks, workspaceId]);

  useEffect(() => {
    if (user && !isWorkspaceLoading && workspaceId) {
      loadAllTasks();
    }
  }, [user, isWorkspaceLoading, workspaceId, loadAllTasks]);

  const handleMoodChange = async (taskId: string, mood: string) => {
    try {
      await updateTask(taskId, { mood });
      await loadAllTasks();
    } catch (err) {
      console.error('Failed to update mood', err);
    }
  };

  const handleTransfer = async (taskId: string) => {
    const targetUserId = 'user-1';
    try {
      await transferTask(taskId, targetUserId);
      await loadAllTasks();
    } catch (err) {
      alert('Failed to transfer task');
    }
  };

  const handleNudge = async (taskId: string) => {
    try {
      await nudgeTask(taskId);
      alert('Nudge sent!');
    } catch (err) {
      alert('Failed to nudge task');
    }
  };

  const handleCreateTask = async (newTaskData: any) => {
    try {
      await createTask(newTaskData);
      await loadAllTasks();
    } catch (err) {
      console.error('Failed to create task', err);
      alert('Failed to create task');
    }
  };

  const handleUpdateTask = async (updatedTask: any) => {
    if (!selectedTaskId) return;
    try {
      await updateTask(selectedTaskId, updatedTask);
      await loadAllTasks();
    } catch (err) {
      console.error('Failed to update task', err);
      alert('Failed to update task');
    }
  };

  const handleTaskMove = async (taskId: string, target: { status?: string; prevId?: string | null; nextId?: string | null }) => {
    if (target.status) {
      try {
        await updateTask(taskId, { status: target.status });
        await loadAllTasks();
      } catch (err) {
        console.error('Failed to move task status', err);
        alert('Failed to move task');
      }
    }
  };

  const updateTaskPosition = async (id: string, prevId: string | null, nextId: string | null) => {
    console.warn("updateTaskPosition called but not implemented");
  };

  if (authLoading || isWorkspaceLoading || (isTasksLoading && tasks.length === 0)) {
    return <div className="flex items-center justify-center h-screen text-gray-500">Loading...</div>;
  }

  if (!user) {
    return null;
  }

  if (error) {
    return <div className="flex items-center justify-center h-screen text-red-500">Error: {error.message}</div>;
  }

  const personalTasks = tasks.filter(t => t.assigneeId === user.id);
  const teamTasks = tasks.filter(t => t.workspaceId === workspaceId);

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <header className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Good Morning, {user.name}!</h1>
          <p className="text-slate-500">Here's what you have on your plate for today and this week.</p>
        </div>

        <div className="flex items-center gap-4">
          <TaskSearch onTaskClick={(id: string) => setSelectedTaskId(id)} />

          <div className="flex items-center bg-white rounded-xl p-1 border border-slate-200 shadow-sm w-fit">
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
                viewMode === 'list' ? 'bg-indigo-50 text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <LayoutList size={18} />
              List
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
                viewMode === 'kanban' ? 'bg-indigo-50 text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <LayoutGrid size={18} />
              Kanban
            </button>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center gap-2 mb-6 text-blue-600">
            <Clock className="w-5 h-5" />
            <h2 className="text-xl font-semibold">Today's Focus</h2>
          </div>

          {todayTasks.length > 0 ? (
            viewMode === 'list' ? (
              <TaskList
                tasks={todayTasks}
                onTaskClick={(id: string) => setSelectedTaskId(id)}
                onToggleComplete={(id: string) => {}}
                onCreateClick={() => setIsCreateModalOpen(true)}
                onTransfer={handleTransfer}
                onMoodChange={handleMoodChange}
              />
            ) : (
              <KanbanBoard
                tasks={todayTasks}
                onTaskMove={handleTaskMove}
                onTaskClick={(id: string) => setSelectedTaskId(id)}
                onCreateClick={() => setIsCreateModalOpen(true)}
              />
            )
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-slate-400">
              <p>No tasks due today. Enjoy your day!</p>
            </div >
          )}
        </section>

        <section className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center gap-2 mb-6 text-indigo-600">
            <Calendar className="w-5 h-5" />
            <h2 className="text-xl font-semibold">Up Coming This Week</h2>
          </div>

          {weekTasks.length > 0 ? (
            viewMode === 'list' ? (
              <TaskList
                tasks={weekTasks}
                onTaskClick={(id: string) => setSelectedTaskId(id)}
                onToggleComplete={(id: string) => {}}
                onCreateClick={() => setIsCreateModalOpen(true)}
                onTransfer={handleTransfer}
                onMoodChange={handleMoodChange}
              />
            ) : (
              <KanbanBoard
                tasks={weekTasks}
                onTaskMove={handleTaskMove}
                onTaskClick={(id: string) => setSelectedTaskId(id)}
                onCreateClick={() => setIsCreateModalOpen(true)}
              />
            )
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-slate-400">
              <p>No tasks scheduled for this week.</p>
            </div >
          )}
        </section>
      </div>

      {tasks.some(t => t.dueAt && new Date(t.dueAt) < new Date() && !t.completedAt) && (
        <div className="mt-8 bg-red-50 border border-red-100 rounded-xl p-4 flex items-center gap-3 text-red-700">
          <AlertCircle className="w-5 h-5" />
          <p className="text-sm font-medium">You have several overdue tasks. Please review them in "My Tasks".</p>
        </div>
      )}

      <TaskCreateModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreate={handleCreateTask}
      />

      <TaskDetailDrawer
        task={tasks.find(t => t.id === selectedTaskId) || null}
        isOpen={!!selectedTaskId}
        onClose={() => setSelectedTaskId(null)}
        onSave={handleUpdateTask}
      />
    </div>
  );
}
