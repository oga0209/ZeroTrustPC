'use client';

import { useState, useCallback } from 'react';
import { apiRequest } from '@/lib/api';

export interface Workspace {
  id: string;
  name: string;
  plan: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface CreateWorkspacePayload {
  name: string;
  plan?: string;
}

export function useWorkspaces() {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchWorkspaces = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await apiRequest<Workspace[]>('/organization/workspaces');
      setWorkspaces(data);
      return data;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error occurred'));
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createWorkspace = async (payload: CreateWorkspacePayload) => {
    setIsLoading(true);
    setError(null);
    try {
      const newWorkspace = await apiRequest<Workspace>('/organization/workspaces', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setWorkspaces((prev) => [...prev, newWorkspace]);
      return newWorkspace;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error occurred'));
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    workspaces,
    isLoading,
    error,
    fetchWorkspaces,
    createWorkspace,
  };
}
