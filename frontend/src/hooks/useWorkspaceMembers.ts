'use client';

import { useState, useCallback } from 'react';
import { apiRequest } from '@/lib/api';

export interface WorkspaceMember {
  id: string;
  workspaceId: string;
  userId: string;
  role: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
}

export interface AddMemberPayload {
  userId: string;
  role?: string;
}

export interface UpdateRolePayload {
  role: string;
}

export function useWorkspaceMembers(workspaceId: string) {
  const [members, setMembers] = useState<WorkspaceMember[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchMembers = useCallback(async () => {
    if (!workspaceId) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await apiRequest<WorkspaceMember[]>(`/organization/workspaces/${workspaceId}/members`);
      setMembers(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error occurred'));
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [workspaceId]);

  const addMember = async (payload: AddMemberPayload) => {
    setIsLoading(true);
    setError(null);
    try {
      const newMember = await apiRequest<WorkspaceMember>(`/organization/workspaces/${workspaceId}/members`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setMembers((prev) => [...prev, newMember]);
      return newMember;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error occurred'));
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const updateRole = async (userId: string, role: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const updatedMember = await apiRequest<WorkspaceMember>(`/organization/workspaces/${workspaceId}/members/${userId}`, {
        method: 'PATCH',
        body: JSON.stringify({ role }),
      });
      setMembers((prev) =>
        prev.map((m) => (m.userId === userId ? updatedMember : m))
      );
      return updatedMember;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error occurred'));
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    members,
    isLoading,
    error,
    fetchMembers,
    addMember,
    updateRole,
  };
}
