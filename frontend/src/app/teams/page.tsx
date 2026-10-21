'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useWorkspaces } from '@/hooks/useWorkspaces';
import { useTeams } from '@/hooks/useTeams';
import TeamSelector from '@/components/organization/TeamSelector';
import CreateTeamModal from '@/components/organization/CreateTeamModal';
import AddMemberModal from '@/components/organization/AddMemberModal';
import { Users, Loader2, AlertCircle, Plus } from 'lucide-react';

export default function TeamsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const { workspaces, isLoading: workspacesLoading, fetchWorkspaces } = useWorkspaces();
  const { teams, members, isLoading: teamsLoading, fetchTeams, fetchTeamMembers, createTeam, addMember } = useTeams();

  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // 1. Fetch workspaces
  useEffect(() => {
    fetchWorkspaces();
  }, [fetchWorkspaces]);

  // 2. Set first workspace as active if no workspace is selected
  useEffect(() => {
    if (workspaces.length > 0 && !workspaceId) {
      setWorkspaceId(workspaces[0].id);
    }
  }, [workspaces, workspaceId]);

  // 3. Fetch teams when workspace changes
  useEffect(() => {
    if (workspaceId) {
      fetchTeams(workspaceId);
    }
  }, [workspaceId, fetchTeams]);

  // 4. Fetch team members when a team is selected
  useEffect(() => {
    if (selectedTeamId) {
      fetchTeamMembers(selectedTeamId);
    }
  }, [selectedTeamId, fetchTeamMembers]);

  const handleCreateTeam = async (name: string) => {
    if (!workspaceId) {
      alert('No active workspace selected.');
      return;
    }
    await createTeam(workspaceId, name);
    // Refresh teams list
    await fetchTeams(workspaceId);
  };

  const handleAddMember = async (email: string, role: string) => {
    if (!selectedTeamId) return;
    await addMember(selectedTeamId, email);
    // Refresh members list
    await fetchTeamMembers(selectedTeamId);
  };

  if (authLoading) {
    return <div className="flex items-center justify-center h-screen text-gray-500">Checking authentication...</div>;
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <header className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Teams</h1>
          <p className="text-slate-500">Manage your organization's teams and their members.</p>
        </div>

        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors font-medium shadow-sm"
        >
          <Plus className="w-5 h-5" />
          Create New Team
        </button>
      </header>

      <div className="max-w-4xl mx-auto space-y-6">
        {/* Workspace Selection (if multiple) */}
        {workspaces.length > 1 && (
          <div className="bg-white p-4 rounded-xl border shadow-sm">
            <label className="block text-sm font-medium text-slate-700 mb-2">Current Workspace</label>
            <select
              value={workspaceId || ''}
              onChange={(e) => setWorkspaceId(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              {workspaces.map(ws => (
                <option key={ws.id} value={ws.id}>{ws.name}</option>
              ))}
            </select>
          </div >
        )}

        {/* Team Selection */}
        <div className="bg-white p-6 rounded-xl border shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-800">Select a Team</h2>
            {teamsLoading && <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />}
          </div>

          <TeamSelector
            teams={teams}
            selectedTeamId={selectedTeamId}
            onTeamSelect={setSelectedTeamId}
            isLoading={teamsLoading}
          />
        </div>

        {/* Team Members List */}
        {selectedTeamId && (
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-slate-800">Team Members</h2>
              {members.length > 0 && (
                <span className="bg-indigo-100 text-indigo-600 px-3 py-1 rounded-full text-sm font-medium">
                  {members.length} Members
                </span>
              )}
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="text-sm bg-indigo-600 text-white px-3 py-1.5 rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-1"
              >
                <Plus className="w-4 h-4" />
                Add Member
              </button>
            </div>

            {members.length > 0 ? (
              <div className="divide-y">
                {members.map((member) => (
                  <div key={member.id} className="py-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center font-bold">
                        {member.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-medium text-slate-900">{member.name}</div>
                        <div className="text-sm text-slate-500">{member.email}</div>
                      </div >
                    </div>
                  </div >
                ))}
              </div >
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                <Users className="w-12 h-12 mb-4 opacity-20" />
                <p>No members found in this team.</p>
              </div >
            )}
          </div >
        )}

        {/* Empty state for no selection */}
        {!selectedTeamId && !teamsLoading && (
          <div className="text-center py-12 text-slate-400">
            <p>Please select a team from the dropdown above to view its members.</p>
          </div >
        )}
      </div >

      <CreateTeamModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreate={handleCreateTeam}
      />

      {isAddModalOpen && (
        <AddMemberModal
          onClose={() => setIsAddModalOpen(false)}
          onAdd={handleAddMember}
        />
      )}
    </div >
  );
}
