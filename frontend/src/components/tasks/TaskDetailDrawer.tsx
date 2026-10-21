'use client';

import React, { useEffect, useState } from 'react';
import {
  X,
  Calendar,
  Flag,
  MessageSquare,
  Send,
  MoreVertical,
  CheckCircle2,
  Clock,
  AlignLeft,
  User as UserIcon,
  ChevronRight
} from 'lucide-react';
import { useTasks } from '@/hooks/useTasks';
import { useAuth } from '@/hooks/useAuth';

interface TaskDetailDrawerProps {
  task: any;
  isOpen: boolean;
  onClose: () => void;
}

const PRIORITY_COLORS: Record<string, string> = {
  urgent: 'bg-red-100 text-red-700 border-red-200',
  high: 'bg-orange-100 text-orange-700 border-orange-200',
  medium: 'bg-blue-100 text-blue-700 border-blue-200',
  low: 'bg-gray-100 text-gray-700 border-gray-200',
};

const STATUS_OPTIONS = [
  { label: 'Todo', value: 'todo' },
  { label: 'In Progress', value: 'in_progress' },
  { label: 'Done', value: 'done' },
];

const PRIORITY_OPTIONS = [
  { label: 'Low', value: 'low' },
  { label: 'Medium', value: 'medium' },
  { label: 'High', value: 'high' },
  { label: 'Urgent', value: 'urgent' },
];

const MOOD_OPTIONS = [
  { label: '順調', value: '😊' },
  { label: '困難', value: '😟' },
  { label: '辛い', value: '🤒' },
];

const TaskDetailDrawer = ({ task, isOpen, onClose }: TaskDetailDrawerProps) => {
  const { updateTask, fetchComments, addComment } = useTasks();
  const { user } = useAuth();
  const [isSaving, setIsSaving] = useState(false);
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isLoadingComments, setIsLoadingComments] = useState(false);

  // Local state for editing
  const [editedTask, setEditedTask] = useState<any>(null);

  useEffect(() => {
    if (isOpen && task) {
      setEditedTask({ ...task });
      loadComments();
    }
  }, [isOpen, task]);

  const loadComments = async () => {
    if (!task?.id) return;
    setIsLoadingComments(true);
    try {
      const fetchedComments = await fetchComments(task.id);
      setComments(fetchedComments);
    } catch (err) {
      console.error('Failed to load comments', err);
    } finally {
      setIsLoadingComments(false);
    }
  };

  const handleSave = async () => {
    if (!editedTask?.id) return;
    setIsSaving(true);
    try {
      await updateTask(editedTask.id, {
        title: editedTask.title,
        description: editedTask.description,
        status: editedTask.status,
        priority: editedTask.priority,
        dueAt: editedTask.dueAt || undefined,
        mood: editedTask.mood || null,
      });
      onClose();
    } catch (err) {
      console.error('Failed to save task details', err);
      alert('Failed to save changes');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !task?.id) return;

    try {
      const comment = await addComment(task.id, newComment);
      setComments([...comments, comment]);
      setNewComment('');
    } catch (err) {
      console.error('Failed to add comment', err);
      alert('Failed to post comment');
    }
  };

  if (!isOpen || !editedTask) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm z-[60]"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="fixed inset-y-0 right-0 w-full max-w-md bg-white shadow-2xl z-[70] flex flex-col animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors">
              <X size={20} />
            </button>
            <h3 className="font-bold text-slate-900">Task Details</h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="px-3 py-1.5 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-all disabled:opacity-50"
            >
              {isSaving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          {/* Title & Status Section */}
          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Title</label>
              <input
                type="text"
                value={editedTask.title}
                onChange={(e) => setEditedTask({ ...editedTask, title: e.target.value })}
                className="w-full text-xl font-bold text-slate-900 border-none focus:ring-0 p-0 placeholder:text-slate-300"
                placeholder="Task title..."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Status</label>
                <select
                  value={editedTask.status}
                  onChange={(e) => setEditedTask({ ...editedTask, status: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border-none rounded-lg text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500"
                >
                  {STATUS_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Priority</label>
                <select
                  value={editedTask.priority}
                  onChange={(e) => setEditedTask({ ...editedTask, priority: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border-none rounded-lg text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500"
                >
                  {PRIORITY_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Due Date</label>
                <div className="relative">
                  <input
                    type="date"
                    value={editedTask.dueAt ? new Date(editedTask.dueAt).toISOString().split('T')[0] : ''}
                    onChange={(e) => setEditedTask({ ...editedTask, dueAt: e.target.value || undefined })}
                    className="w-full px-3 py-2 bg-slate-50 border-none rounded-lg text-sm text-slate-700 focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Mood</label>
                <div className="flex gap-2 bg-slate-50 p-1 rounded-lg">
                  {MOOD_OPTIONS.map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => setEditedTask({ ...editedTask, mood: opt.value })}
                      className={`flex-1 py-1 text-sm rounded-md transition-all ${editedTask.mood === opt.value ? 'bg-white shadow-sm scale-110' : 'hover:bg-white/50'}`}
                    >
                      {opt.value}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Description Section */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <AlignLeft size={14} />
              Description
            </label>
            <textarea
              value={editedTask.description || ''}
              onChange={(e) => setEditedTask({ ...editedTask, description: e.target.value })}
              className="w-full min-h-[120px] p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none"
              placeholder="Add more details about this task..."
            />
          </div>

          {/* Comments Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <MessageSquare size={14} />
                Comments
              </label>
              <span className="text-xs text-slate-400">{comments.length} messages</span>
            </div>

            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
              {isLoadingComments ? (
                <div className="flex justify-center py-4 text-slate-400 text-sm">Loading comments...</div>
              ) : comments.length === 0 ? (
                <div className="text-center py-4 text-slate-400 text-sm italic">No comments yet. Be the first!</div>
              ) : (
                comments.map((comment) => (
                  <div key={comment.id} className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-xs font-bold flex-shrink-0">
                      {comment.authorId ? 'U' : '?'}
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-700">User</span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(comment.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <div className="text-sm text-slate-600 bg-slate-50 p-2 rounded-lg rounded-tl-none">
                        {comment.text}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleAddComment} className="relative mt-4">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Write a comment..."
                className="w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              />
              <button
                type="submit"
                disabled={!newComment.trim()}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all disabled:opacity-30"
              >
                <Send size={18} />
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default TaskDetailDrawer;

