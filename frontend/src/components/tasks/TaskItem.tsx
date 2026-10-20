'use client';

import React from 'react';
import { Calendar, Tag, User, ArrowRightLeft, Megaphone } from 'lucide-react';

interface TaskItemProps {
  task: {
    id: string;
    title: string;
    status: string;
    priority: string;
    mood?: string | null;
    dueAt?: string;
    assignee?: {
      id: string;
      name: string;
    } | null;
  };
  onClick: (id: string) => void;
  onToggleComplete: (id: string) => void;
  onTransfer?: (id: string) => void;
  onMoodChange?: (id: string, mood: string) => void;
  onNudge?: (id: string) => void;
}

const MOOD_OPTIONS = [
  { label: '順調', value: '😊', icon: 'smile' },
  { label: '困難', value: '😟', icon: 'frown' },
  { label: '辛い', value: '🤒', icon: 'thermometer' },
];

const TaskItem = ({ task, onClick, onToggleComplete, onTransfer, onMoodChange, onNudge }: TaskItemProps) => {
  const priorityColors: Record<string, string> = {
    urgent: 'bg-red-100 text-red-700',
    high: 'bg-orange-100 text-orange-700',
    medium: 'bg-blue-100 text-blue-700',
    low: 'bg-gray-100 text-gray-700',
  };

  return (
    <div
      onClick={() => onClick(task.id)}
      className="group flex items-center justify-between p-3 mb-2 bg-white border rounded-lg cursor-pointer hover:border-indigo-500 transition-all shadow-sm"
    >
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          className="w-4 h-4 rounded border-gray-300 cursor-pointer"
          checked={task.status === 'done'}
          onChange={(e) => {
            e.stopPropagation();
            onToggleComplete(task.id);
          }}
        />
        <div className="flex flex-col">
          <span className={`text-sm font-medium ${task.status === 'done' ? 'line-through text-gray-400' : 'text-gray-700'}`}>
            {task.title}
          </span >
          {task.mood && (
            <span className="text-xs text-gray-500">{task.mood}</span>
          )}
        </div >
        <div className="flex items-center gap-3">
          <span className={`text-xs px-2 py-1 rounded-full font-semibold ${priorityColors[task.priority] || priorityColors.medium}`}>
            {task.priority}
          </span >
        </div >
      </div >
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <User size={12} />
            <span>{task.assignee?.name || 'Unassigned'}</span>
          </div>
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            {onNudge && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onNudge(task.id);
                }}
                className="p-1 hover:bg-orange-100 rounded-full text-orange-600"
                title="Nudge assignee"
              >
                <Megaphone size={14} />
              </button>
            )}
            {onTransfer && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onTransfer(task.id);
                }}
                className="p-1 hover:bg-indigo-100 rounded-full text-indigo-600"
                title="Transfer task"
              >
                <ArrowRightLeft size={14} />
              </button>
            )}
          </div >
        </div >
      </div >
    </div >
  );
};

export default TaskItem;
