import React, { useState, useEffect } from 'react';
import { X, Calendar, Flag, AlignLeft } from 'lucide-react';

interface TaskCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (task: any) => void;
}

const PRIORITY_OPTIONS = [
  { label: 'Low', value: 'low' },
  { label: 'Medium', value: 'medium' },
  { label: 'High', value: 'high' },
  { label: 'Urgent', value: 'urgent' },
];

const TaskCreateModal = ({ isOpen, onClose, onCreate }: TaskCreateModalProps) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueAt, setDueAt] = useState<string>('');

  useEffect(() => {
    if (!isOpen) {
      setTitle('');
      setDescription('');
      setPriority('medium');
      setDueAt('');
      return;
    }
  }, [isOpen]);

  const parseTitle = (text: string) => {
    const priorityMap: Record<string, string> = {
      '#high': 'high',
      '#medium': 'medium',
      '#low': 'low',
      '#urgent': 'urgent',
    };

    let newPriority = '';
    let newDueAt = '';

    // Priority parsing
    for (const [marker, value] of Object.entries(priorityMap)) {
      if (text.toLowerCase().includes(marker)) {
        newPriority = value;
        break;
      }
    }

    // Simple Date parsing
    const lowerText = text.toLowerCase();
    if (lowerText.includes('today')) {
      newDueAt = new Date().toISOString().split('T')[0];
    } else if (lowerText.includes('tomorrow')) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      newDueAt = tomorrow.toISOString().split('T')[0];
    }

    return { newPriority, newDueAt };
  };

  const handleTitleChange = (val: string) => {
    setTitle(val);
    const { newPriority, newDueAt } = parseTitle(val);
    if (newPriority) setPriority(newPriority);
    if (newDueAt) setDueAt(newDueAt);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm px-4">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden border border-slate-200">
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <h3 className="text-xl font-bold text-slate-900">Create New Task</h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-500">
            <X size={20} />
          </button>
        </div >

        <div className="p-6 space-y-6">
          {/* Task Title */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Task Title</label>
            <div className="relative">
              <input
                autoFocus
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="What needs to be done? (e.g. 'Finish report tomorrow #high')"
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-slate-900 placeholder:text-slate-400"
              />
            </div >
            <p className="text-[11px] text-slate-400 italic">
              Tip: Use #high, #medium, #low, or #urgent to set priority automatically.
            </p>
          </div >

          {/* Task Description */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <AlignLeft size={16} className="text-slate-400" />
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add more details about this task..."
              rows={3}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-slate-900 placeholder:text-slate-400 resize-none"
            />
          </div >

          <div className="grid grid-cols-2 gap-4">
            {/* Priority Selection */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <Flag size={16} className="text-slate-400" />
                Priority
              </label>
              <div className="relative">
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl bg-white text-slate-700 focus:ring-2 focus:ring-indigo-500 outline-none transition-all appearance-none"
                >
                  {PRIORITY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400">
                  <div className="border-l border-slate-200 h-4 mx-1"></div >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </div >
              </div >
            </div >

            {/* Due Date Selection */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <Calendar size={16} className="text-slate-400" />
                Due Date
              </label>
              <input
                type="date"
                value={dueAt}
                onChange={(e) => setDueAt(e.target.value)}
                className="w-full px-3 py-2.5 border border-slate-200 rounded-xl bg-white text-slate-700 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              />
            </div >
          </div >
        </div >

        <div className="flex items-center justify-between p-5 bg-slate-50 border-t border-slate-100">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold text-slate-600 hover:text-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onCreate({
                title,
                description: description || undefined,
                priority,
                dueAt: dueAt || undefined
              });
              setTitle('');
              setDescription('');
              setPriority('medium');
              setDueAt('');
              onClose();
            }}
            disabled={!title}
            className="px-6 py-2.5 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 shadow-md shadow-indigo-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Create Task
          </button>
        </div >
      </div >
    </div >
  );
};

export default TaskCreateModal;
