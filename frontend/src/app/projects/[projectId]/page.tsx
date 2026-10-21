'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import TaskList from '@/components/tasks/TaskList';
import TaskCreateModal from '@/components/tasks/TaskCreateModal';
import TaskDetailDrawer from '@/components/tasks/TaskDetailDrawer';
import { useTasks } from '@/hooks/useTasks';

export default function ProjectPage() {
  const params = useParams();
  const projectId = params.projectId as string;
  const {
    tasks,
    isLoading,
    error,
    fetchTasks,
    toggleTaskCompletion,
  } = useTasks();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  useEffect(() => {
    fetchTasks({ projectId });
  }, [projectId, fetchTasks]);

  const handleCreateTask = async (taskData: any) => {
    try {
      const res = await fetch('/api/v1/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...taskData, projectId }),
      });
      if (!res.ok) throw new Error('Failed to create task');
      await fetchTasks({ projectId });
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
      await fetchTasks({ projectId });
    } catch (error) {
      console.error('Failed to update task:', error);
    }
  };

  const selectedTask = tasks.find(t => t.id === selectedTaskId) || null;

  if (isLoading) {
    return <div className="flex items-center justify-center h-screen text-gray-500">Loading project tasks...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-6 bg-white border-b flex justify-between items-center">
        <h1 className="text-2xl font-bold">Project: {projectId}</h1>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
        >
          + Add Task
        </button>
      </div>

      <div className="p-6">
        <TaskList
          tasks={tasks}
          onTaskClick={(id) => setSelectedTaskId(id)}
          onToggleComplete={toggleTaskCompletion}
          onCreateClick={() => setIsModalOpen(true)}
        />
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
