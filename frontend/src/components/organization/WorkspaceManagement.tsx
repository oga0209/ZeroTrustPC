'use client';

import React, { useEffect, useState } from 'react';
import { useWorkspaces } from '@/hooks/useWorkspaces';
import { useRouter } from 'next/navigation';
import { Plus, Building2, Loader2, AlertCircle, ArrowRight } from 'lucide-react';

interface WorkspaceCardProps {
  workspace: any;
}

const WorkspaceCard = ({ workspace }: WorkspaceCardProps) => {
  const router = useRouter();

  const handleSelect = () => {
    router.push(`/workspaces/${workspace.id}`);
  };

  return (
    <div
      onClick={handleSelect}
      className="group relative bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all cursor-pointer"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg group-hover:bg-indigo-100 transition-colors">
            <Building2 className="w-6 h-6" />
          </div >
          <div>
            <h3 className="font-semibold text-slate-900">{workspace.name}</h3>
            <p className="text-xs text-slate-500 capitalize">{workspace.plan} plan</p>
          </div >
        </div >
        <ArrowRight className="w-5 h-5 text-slate-300 group-hover:text-indigo-500 transition-colors" />
      </div >
    </div >
  );
};

export default function WorkspaceManagement() {
  const { workspaces, isLoading, error, fetchWorkspaces, createWorkspace } = useWorkspaces();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newWorkspaceName, setNewWorkspaceName] = useState('');

  useEffect(() => {
    fetchWorkspaces();
  }, [fetchWorkspaces]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWorkspaceName.trim()) return;

    try {
      await createWorkspace({ name: newWorkspaceName });
      setNewWorkspaceName('');
      setIsCreateModalOpen(false);
    } catch (err) {
      alert('Failed to create workspace');
    }
  };

  if (isLoading && workspaces.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
      </div >
    );
  }

  if (error && workspaces.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-red-500">
        <AlertCircle className="w-8 h-8 mb-2" />
        <p>Failed to load workspaces.</p>
      </div >
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Workspaces</h1>
          <p className="text-slate-500">Manage your organizations and teams.</p>
        </div >
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors font-medium shadow-sm"
        >
          <Plus className="w-5 h-5" />
          New Workspace
        </button>
      </div >

      {workspaces.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-300">
          <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500">You haven't created any workspaces yet.</p>
        </div >
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {workspaces.map((workspace) => (
            <WorkspaceCard
              key={workspace.id}
              workspace={workspace}
            />
          ))}
        </div >
      )}

      {/* Simple Modal for Workspace Creation */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl">
            <h2 className="text-xl font-semibold mb-4">Create New Workspace</h2>
            <form onSubmit={handleCreate}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Workspace Name
                </label>
                <input
                  type="text"
                  value={newWorkspaceName}
                  onChange={(e) => setNewWorkspaceName(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="e.g. Acme Corp"
                  autoFocus
                />
              </div >
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
                >
                  Create
                </button>
              </div >
            </form>
          </div >
        </div >
      )}
    </div >
  );
}
