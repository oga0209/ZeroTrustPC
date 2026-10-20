'use client';

import React from 'react';
import { Plus } from 'lucide-react';
import TaskItem from './TaskItem';

interface Task {
  id: string;
  title: string;
  status: string;
  priority: string;
  mood?: string | null;
  dueAt?: string;
  assigneeId?: string;
}

interface TaskListProps {
  tasks: Task[];
  onTaskClick: (id: string) => void;
  onToggleComplete: (id: string) => void;
  onCreateClick: () => void;
  onTransfer?: (id: string) => void;
  onMoodChange?: (id: string, mood: string) => void;
  onNudge?: (id: string) => void;
}

const TaskList = ({ tasks, onTaskClick, onToggleComplete, onCreateClick, onTransfer, onMoodChange, onNudge }: TaskListProps) => {
  return (
    <div className="max-w-3xl mx-auto w-full px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">My Tasks</h2>
        <div className="flex gap-2">
          <button
            onClick={onCreateClick}
            className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <Plus size={16} />
            New Task
          </button>
          <select className="text-sm border rounded-md px-2 py-1">
            <option>All Statuses</option>
            <option>Todo</option>
            <option>In Progress</option>
            <option>Done</option>
          </select>
        </div >
      </div >
      <div className="space-y-1">
        {tasks.length === 0 ? (
          <div className="text-center py-12 text-gray-500 border-2 border-dashed rounded-xl">
            No tasks found. Create one to get started!
          </div >
        ) : (
          tasks.map(task => (
            <TaskItem
              key={task.id}
              task={task}
              onClick={onTaskClick}
              onToggleComplete={onToggleComplete}
              onTransfer={onTransfer}
              onMoodChange={onMoodChange}
              onNudge={onNudge}
            />
          ))
        )}
      </div >
    </div >
  );
};

export default TaskList;
