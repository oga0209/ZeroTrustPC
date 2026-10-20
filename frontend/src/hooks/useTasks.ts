'use client';

import { useState, useEffect, useCallback } from 'react';
import { apiRequest } from '@/lib/api';

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  mood?: string | null;
  workspaceId: string;
  projectId: string | null;
  assigneeId: string | null;
  assignee: {
    id: string;
    name: string;
  } | null;
  parentId: string | null;
  dueAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  position: number;
}

export interface Comment {
  id: string;
  text: string;
  authorId: string;
  createdAt: string;
}

export interface TaskFilters {
  scope?: 'me' | 'teams' | 'combined';
  focus?: 'today' | 'week';
  workspaceId?: string;
  projectId?: string;
  status?: string;
  priority?: string;
  tag?: string;
  dueFrom?: string;
  dueTo?: string;
  q?: string;
  sort?: string;
  assigneeId?: string;
}

interface FetchTasksResponse {
  tasks: Task[];
  nextCursor: string | null;
}

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchTasks = useCallback(async (filters: TaskFilters = {}): Promise<Task[]> => {
    setIsLoading(true);
    setError(null);
    try {
      const queryParams = new URLSearchParams();
      if (filters.scope) queryParams.append('scope', filters.scope);
      if (filters.focus) queryParams.append('focus', filters.focus);
      if (filters.workspaceId) queryParams.append('workspaceId', filters.workspaceId);
      if (filters.projectId) queryParams.append('projectId', filters.projectId);
      if (filters.status) queryParams.append('status', filters.status);
      if (filters.priority) queryParams.append('priority', filters.priority);
      if (filters.tag) queryParams.append('tag', filters.tag);
      if (filters.dueFrom) queryParams.append('dueFrom', filters.dueFrom);
      if (filters.dueTo) queryParams.append('dueTo', filters.dueTo);
      if (filters.q) queryParams.append('q', filters.q);
      if (filters.sort) queryParams.append('sort', filters.sort);
      if (filters.assigneeId) queryParams.append('assigneeId', filters.assigneeId);

      const response = await apiRequest<FetchTasksResponse>(`/tasks?${queryParams.toString()}`);
      setTasks(response.tasks);
      return response.tasks;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error occurred'));
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchTask = async (id: string): Promise<Task> => {
    try {
      return await apiRequest<Task>(`/tasks/${id}`);
    } catch (err) {
      console.error('Failed to fetch task', err);
      throw err;
    }
  };

  const createTask = async (taskData: Partial<Task>) => {
    try {
      const newTask = await apiRequest<Task>('/tasks', {
        method: 'POST',
        body: JSON.stringify(taskData),
      });
      setTasks(prev => [newTask, ...prev]);
      return newTask;
    } catch (err) {
      console.error('Failed to create task', err);
      throw err;
    }
  };

  const updateTaskPosition = async (id: string, prevId: string | null, nextId: string | null) => {
    try {
      await apiRequest<void>(`/tasks/${id}/move`, {
        method: 'PATCH',
        body: JSON.stringify({ prevId, nextId }),
      });
    } catch (err) {
      console.error('Failed to update task position', err);
      throw err;
    }
  };

  const transferTask = async (taskId: string, newAssigneeId: string) => {
    try {
      await apiRequest<Task>(`/tasks/${taskId}/transfer`, {
        method: 'PATCH',
        body: JSON.stringify({ assigneeId: newAssigneeId }),
      });
    } catch (err) {
      console.error('Failed to transfer task', err);
      throw err;
    }
  };

  const nudgeTask = async (taskId: string) => {
    try {
      await apiRequest<void>(`/tasks/${taskId}/nudge`, {
        method: 'PATCH',
      });
    } catch (err) {
      console.error('Failed to nudge task', err);
      throw err;
    }
  };

  const toggleTaskCompletion = async (task: Task) => {
    const newStatus = task.status === 'done' ? 'todo' : 'done';
    try {
      const updatedTask = await apiRequest<Task>(`/tasks/${task.id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus }),
      });
      setTasks(prev => prev.map(t => t.id === task.id ? updatedTask : t));
    } catch (err) {
      console.error('Failed to toggle task completion', err);
      throw err;
    }
  };

  const updateTask = async (id: string, updates: Partial<Task>) => {
    try {
      const updatedTask = await apiRequest<Task>(`/tasks/${id}`, {
        method: 'PUT',
        body: JSON.stringify(updates),
      });
      setTasks(prev => prev.map(t => t.id === id ? updatedTask : t));
      return updatedTask;
    } catch (err) {
      console.error('Failed to update task', err);
      throw err;
    }
  };

  const fetchComments = async (taskId: string): Promise<Comment[]> => {
    try {
      return await apiRequest<Comment[]>(`/tasks/${taskId}/comments`);
    } catch (err) {
      console.error('Failed to fetch comments', err);
      throw err;
    }
  };

  const addComment = async (taskId: string, text: string): Promise<Comment> => {
    try {
      return await apiRequest<Comment>(`/tasks/${taskId}/comments`, {
        method: 'POST',
        body: JSON.stringify({ text }),
      });
    } catch (err) {
      console.error('Failed to add comment', err);
      throw err;
    }
  };

  return {
    tasks,
    isLoading,
    error,
    fetchTasks,
    fetchTask,
    createTask,
    updateTaskPosition,
    transferTask,
    nudgeTask,
    toggleTaskCompletion,
    updateTask,
    fetchComments,
    addComment,
  };
}
