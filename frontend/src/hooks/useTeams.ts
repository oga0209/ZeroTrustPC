'use client';

import { useState, useCallback } from 'react';
import { apiRequest } from '@/lib/api';

export interface Team {
  id: string;
  name: string;
  workspaceId: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
}

export function useTeams() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchTeams = useCallback(async (workspaceId: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await apiRequest<Team[]>(`/organization/workspaces/${workspaceId}/teams`);
      setTeams(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error occurred'));
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchTeamMembers = useCallback(async (teamId: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await apiRequest<TeamMember[]>(`/organization/teams/${teamId}/members`);
      setMembers(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error occurred'));
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createTeam = async (workspaceId: string, name: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const newTeam = await apiRequest<Team>(`/organization/teams`, {
        method: 'POST',
        body: JSON.stringify({ workspaceId, name }),
      });
      setTeams((prev) => [...prev, newTeam]);
      return newTeam;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error occurred'));
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const addMember = async (teamId: string, email: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const newMember = await apiRequest<TeamMember>(`/organization/teams/${teamId}/members`, {
        method: 'POST',
        body: JSON.stringify({ email }),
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

  return {
    teams,
    members,
    isLoading,
    error,
    fetchTeams,
    fetchTeamMembers,
    createTeam,
    addMember,
  };
}
