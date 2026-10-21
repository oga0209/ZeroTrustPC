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
import { LayoutList, LayoutGrid, AlertCircle } from 'lucide-react';

export default function MyTasksPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const { fetchTasks, tasks, isLoading, error, updateTask, transferTask, nudgeTask, createTask } = useTasks();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (user) {
      fetchTasks();
    }
  }, [user, fetchTasks]);

  const handleMoodChange = async (taskId: string, mood: string) => {
    try {
      await updateTask(taskId, { mood });
    } catch (err) {
      console.error('Failed to update mood', err);
    }
  };

  const handleTransfer = async (taskId: string) => {
    const targetUserId = 'user-1'; // Placeholder
    try {
      await transferTask(taskId, targetUserId);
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
    } catch (err) {
      console.error('Failed to create task', err);
      alert('Failed to create task');
    }
  };

  const handleTaskMove = async (taskId: string, target: { status?: string; prevId?: string | null; nextId?: string | null }) => {
    if (target.status) {
      try {
        await updateTask(taskId, { status: target.status });
      } catch (err) {
        console.error('Failed to move task status', err);
        alert('Failed to move task');
      }
    }
  };

  const handleUpdateTask = async (updatedTask: any) => {
    if (!selectedTaskId) return;
    try {
      await updateTask(selectedTaskId, updatedTask);
    } catch (err) {
      console.error('Failed to update task', err);
      alert('Failed to update task');
    }
  };

  if (authLoading) {
    return <div className="flex items-center justify-center h-screen text-gray-500">Checking authentication...</div>;
  }

  if (!user) {
    return null;
  }

  if (isLoading) {
    return <div className="flex items-center justify-center h-screen text-gray-500">Loading tasks...</div>;
  }

  if (error) {
    return <div className="flex items-center justify-center h-screen text-red-500">Error: {error.message}</div>;
  }

  // Filter tasks assigned to the current user
  const myTasks = tasks.filter(t => t.assigneeId === user.id);

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <header className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">My Tasks</h1>
          <p className="text-slate-500">Tasks assigned specifically to you.</p>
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
          </div >
        </div >
      </header>

      <div className="mb-6">
        {myTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400 bg-white rounded-xl border border-dashed">
            <AlertCircle className="w-12 h-12 mb-4" />
            <p>No tasks assigned to you yet.</p>
          </div >
        ) : (
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-slate-800">
                {viewMode === 'list' ? 'Task List' : 'Kanban Board'} ({myTasks.length})
              </h2>
              <button
                onClick={() => setIsCreateModalOpen(true)}
                className="text-sm bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
              >
                + Create New Task
              </button>
            </div>

            {viewMode === 'list' ? (
              <TaskList
                tasks={myTasks}
                onTaskClick={(id: string) => setSelectedTaskId(id)}
                onToggleComplete={() => {}}
                onCreateClick={() => setIsCreateModalOpen(true)}
                onTransfer={handleTransfer}
                onMoodChange={handleMoodChange}
                onNudge={handleNudge}
              />
            ) : (
              <KanbanBoard
                tasks={myTasks}
                onTaskMove={handleTaskMove}
                onTaskClick={(id: string) => setSelectedTaskId(id)}
                onCreateClick={() => setIsCreateModalOpen(true)}
              />
            )}
          </div >
        )}
      </div >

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
    </div >
  );
}
