import React from 'react';
import { Team } from '@/hooks/useTeams';

interface TeamSelectorProps {
  teams: Team[];
  selectedTeamId: string | null;
  onTeamSelect: (teamId: string) => void;
  isLoading: boolean;
}

export default function TeamSelector({
  teams,
  selectedTeamId,
  onTeamSelect,
  isLoading,
}: TeamSelectorProps) {
  if (isLoading) {
    return <div className="h-8 w-full bg-gray-100 animate-pulse rounded"></div>;
  }

  return (
    <div className="flex items-center gap-2">
      <select
        value={selectedTeamId || ''}
        onChange={(e) => onTeamSelect(e.target.value)}
        className="border border-gray-300 rounded-md px-3 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 w-full max-w-[200px]"
      >
        <option value="">Select a Team</option>
        {teams.map((team) => (
          <option key={team.id} value={team.id}>
            {team.name}
          </option>
        ))}
      </select>
    </div>
  );
}

