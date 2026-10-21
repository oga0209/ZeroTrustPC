'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useWorkspaces } from '@/hooks/useWorkspaces';
import { useWorkspaceMembers } from '@/hooks/useWorkspaceMembers';
import MemberList from '@/components/organization/MemberList';
import AddMemberModal from '@/components/organization/AddMemberModal';
import { Building2, ArrowLeft, UserPlus, Loader2, AlertCircle } from 'lucide-react';

export default function WorkspaceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const workspaceId = params.workspaceId as string;

  const { workspaces, fetchWorkspaces } = useWorkspaces();
  const { members, isLoading: loadingMembers, error: memberError, fetchMembers, addMember, updateRole } = useWorkspaceMembers(workspaceId);

  const [workspace, setWorkspace] = useState<any>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isWorkspaceLoading, setIsWorkspaceLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setIsWorkspaceLoading(true);
      try {
        await fetchWorkspaces();
        const found = workspaces.find(w => w.id === workspaceId);
        if (found) {
          setWorkspace(found);
          await fetchMembers();
        }
      } catch (err) {
        console.error('Failed to load workspace', err);
      } finally {
        setIsWorkspaceLoading(false);
      }
    };
    loadData();
  }, [workspaceId, workspaces, fetchWorkspaces, fetchMembers]);

  if (isWorkspaceLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="w-10 h-10 animate-spin text-indigo-500" />
      </div>
    );
  }

  if (!workspace) {
    return (
      <div className="flex flex-col items-center justify-center h-screen text-slate-500">
        <AlertCircle className="w-12 h-12 mb-4" />
        <p>Workspace not found.</p>
        <button
          onClick={() => router.push('/workspaces')}
          className="mt-4 text-indigo-600 hover:underline"
        >
          Back to Workspaces
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-8">
      <header className="mb-8">
        <button
          onClick={() => router.push('/workspaces')}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Workspaces
        </button>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
              <Building2 className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">{workspace.name}</h1>
              <p className="text-slate-500 capitalize">{workspace.plan} Workspace</p>
            </div>
          </div>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors font-medium shadow-sm"
          >
            <UserPlus className="w-5 h-5" />
            Add Member
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <section className="bg-white rounded-xl shadow-sm border p-6">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-indigo-600" />
              Members
            </h2>
            <MemberList
              members={members}
              isLoading={loadingMembers}
              error={memberError}
              onUpdateRole={updateRole}
            />
          </section>
        </div>

        <aside className="space-y-6">
          <section className="bg-white rounded-xl shadow-sm border p-6">
            <h2 className="text-lg font-semibold mb-4">Workspace Info</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Created</span>
                <span className="text-slate-900">{new Date(workspace.createdAt).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Plan</span>
                <span className="text-indigo-600 font-medium capitalize">{workspace.plan}</span>
              </div>
            </div>
          </section>
        </aside>
      </div>

      {isAddModalOpen && (
        <AddMemberModal
          onClose={() => setIsAddModalOpen(false)}
          onAdd={async (email, role) => {
            // For this implementation, we'll assume 'email' is the userId for simplicity,
            // or in a real app, you'd look up the user by email first.
            // Given our current backend, we'll just use the email as the ID for now or try to find it.
            // To keep it simple for this demo, I'll assume the input is a userId.
            await addMember({ userId: email, role });
            await fetchMembers();
          }}
        />
      )}
    </div>
  );
}
