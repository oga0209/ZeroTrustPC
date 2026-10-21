import React from 'react';
import { TeamMember } from '@/hooks/useTeams';

interface MemberTabsProps {
  members: TeamMember[];
  selectedMemberId: string | null;
  onMemberSelect: (memberId: string | null) => void;
  isLoading: boolean;
}

export default function MemberTabs({
  members,
  selectedMemberId,
  onMemberSelect,
  isLoading,
}: MemberTabsProps) {
  if (isLoading) {
    return <div className="h-8 w-full bg-gray-100 animate-pulse rounded mb-2"></div>;
  }

  if (members.length === 0) {
    return <div className="py-2 text-sm text-gray-400">No members in this team</div>;
  }

  return (
    <div className="flex gap-1 border-b overflow-x-auto no-scrollbar">
      <button
        onClick={() => onMemberSelect(null)}
        className={`px-3 py-2 text-sm whitespace-nowrap transition-colors ${
          selectedMemberId === null
            ? 'border-b-2 border-blue-600 font-medium text-blue-600'
            : 'text-gray-500 hover:text-gray-700'
        }`}
      >
        All Members
      </button>
      {members.map((member) => (
        <button
          key={member.id}
          onClick={() => onMemberSelect(member.id)}
          className={`px-3 py-2 text-sm whitespace-nowrap transition-colors ${
            selectedMemberId === member.id
              ? 'border-b-2 border-blue-600 font-medium text-blue-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          {member.name}
        </button>
      ))}
    </div>
  );
}

