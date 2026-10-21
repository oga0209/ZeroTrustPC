'use client';

import React from 'react';
import { WorkspaceMember } from '@/hooks/useWorkspaceMembers';
import { User, Shield, Mail, Loader2, AlertCircle } from 'lucide-react';

interface MemberListProps {
  members: WorkspaceMember[];
  isLoading: boolean;
  error: Error | null;
  onUpdateRole: (userId: string, role: string) => void;
}

const ROLE_OPTIONS = ['admin', 'member', 'guest'];

const MemberRow = ({
  member,
  onUpdateRole,
}: {
  member: WorkspaceMember;
  onUpdateRole: (userId: string, role: string) => void;
}) => {
  const [isUpdating, setIsUpdating] = React.useState(false);

  const handleRoleChange = async (newRole: string) => {
    if (newRole === member.role) return;
    setIsUpdating(true);
    try {
      await onUpdateRole(member.userId, newRole);
    } catch (err) {
      console.error('Failed to update role', err);
      alert('Failed to update role');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="flex items-center justify-between p-4 border-b last:border-0 hover:bg-slate-50 transition-colors">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center font-bold">
          {member.user.name.charAt(0).toUpperCase()}
        </div>
        <div>
          <div className="font-medium text-slate-900">{member.user.name}</div>
          <div className="text-sm text-slate-500 flex items-center gap-1">
            <Mail className="w-3 h-3" />
            {member.user.email}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-slate-400" />
          <select
            disabled={isUpdating}
            value={member.role}
            onChange={(e) => handleRoleChange(e.target.value)}
            className="text-sm border border-slate-300 rounded-md px-2 py-1 bg-white focus:ring-2 focus:ring-indigo-500 outline-none disabled:opacity-50"
          >
            {ROLE_OPTIONS.map((role) => (
              <option key={role} value={role}>
                {role.charAt(0).toUpperCase() + role.slice(1)}
              </option>
            ))}
          </select>
        </div>
        {isUpdating && <Loader2 className="w-4 h-4 animate-spin text-indigo-500" />}
      </div>
    </div>
  );
};

export default function MemberList({
  members,
  isLoading,
  error,
  onUpdateRole,
}: MemberListProps) {
  if (isLoading && members.length === 0) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  if (error && members.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-red-500">
        <AlertCircle className="w-8 h-8 mb-2" />
        <p>Failed to load members.</p>
      </div>
    );
  }

  if (members.length === 0) {
    return (
      <div className="text-center py-12 text-slate-500 bg-slate-50 rounded-xl border border-dashed">
        <User className="w-12 h-12 mx-auto mb-3 text-slate-300" />
        <p>No members found in this workspace.</p>
      </div>
    );
  }

  return (
    <div className="border rounded-xl overflow-hidden bg-white shadow-sm">
      <div className="bg-slate-50 px-4 py-2 border-b text-xs font-semibold text-slate-500 uppercase tracking-wider">
        Member Name
      </div>
      <div className="divide-y">
        {members.map((member) => (
          <MemberRow
            key={member.id}
            member={member}
            onUpdateRole={onUpdateRole}
          />
        ))}
      </div>
    </div>
  );
}

