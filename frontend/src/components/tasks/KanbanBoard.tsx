'use client';

import React, { useState } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragstartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
  DragOverlay,
  KeyboardSensor,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Plus,
  MoreVertical,
  Calendar,
  Flag,
  User as UserIcon,
  GripVertical,
} from 'lucide-react';
import TaskItem from './TaskItem';
import { Task } from '@/hooks/useTasks';

interface ColumnProps {
  id: string;
  title: string;
  tasks: Task[];
  onTaskMove: (taskId: string, target: { status?: string; prevId?: string | null; nextId?: string | null }) => Promise<void>;
  onTaskClick: (id: string) => void;
}

const priorityColors: Record<string, string> = {
  urgent: 'bg-red-100 text-red-700',
  high: 'bg-orange-100 text-orange-700',
  medium: 'bg-blue-100 text-blue-700',
  low: 'bg-gray-100 text-gray-700',
};

const SortableTaskItem = ({
  task,
  onTaskClick,
  attributes,
  listeners,
  setNodeRef,
  style,
  isDragging
}: any) => {
  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const combinedStyle = {
    ...style,
    transform: CSS.Translate.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={combinedStyle} className={`relative ${isDragging ? 'opacity-30' : ''}`}>
      <div
        onClick={() => onTaskClick(task.id)}
        className="flex items-center justify-between p-3 mb-2 bg-white border rounded-lg cursor-pointer hover:border-indigo-500 transition-all shadow-sm"
      >
        <div className="flex items-center gap-3">
          <div {...attributes} {...listeners} className="cursor-grab text-slate-300 hover:text-slate-500">
            <GripVertical size={16} />
          </div >
          <div className="flex flex-col">
            <span className={`text-sm font-medium ${task.status === 'done' ? 'line-through text-gray-400' : 'text-gray-700'}`}>
              {task.title}
            </span >
            {task.mood && (
              <span className="text-xs text-gray-500">{task.mood}</span>
            )}
          </div >
        </div >
        <div className="flex items-center gap-3">
          <span className={`text-xs px-2 py-1 rounded-full font-semibold ${priorityColors[task.priority] || priorityColors.medium}`}>
            {task.priority}
          </span >
        </div >
      </div >
    </div >
  );
};

const Column = ({ id, title, tasks, onTaskMove, onTaskClick }: ColumnProps) => {
  return (
    <div className="flex flex-col w-full min-w-[300px] bg-slate-100/50 rounded-xl p-4 space-y-4">
      <div className="flex items-center justify-between px-1">
        <h3 className="font-bold text-slate-700 flex items-center gap-2">
          {title}
          <span className="text-xs font-normal text-slate-400 bg-slate-200 px-2 py-0.5 rounded-full">
            {tasks.length}
          </span >
        </h3 >
      </div >

      <div className="flex-1 space-y-2 min-h-[200px]">
        <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <SortableTaskItem
              key={task.id}
              task={task}
              onTaskClick={onTaskClick}
              attributes={{}}
              listeners={{}}
              setNodeRef={() => {}}
              style={{}}
              isDragging={false}
            />
          ))}
        </SortableContext>
      </div >
    </div >
  );
};

const KanbanBoard = ({ tasks, onTaskMove, onTaskClick, onCreateClick }: any) => {
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const columns = [
    { id: 'todo', title: 'To Do' },
    { id: 'in_progress', title: 'In Progress' },
    { id: 'done', title: 'Done' },
  ];

  const handleDragStart = (event: DragstartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) {
      setActiveId(null);
      return;
    }

    const activeId = active.id as string;
    const overId = over.id as string;

    const activeTask = tasks.find((t: any) => t.id === activeId);
    if (!activeTask) return;

    // 1. Dropped over a column
    const overColumn = columns.find(col => col.id === overId);
    if (overColumn) {
      if (activeTask.status !== overColumn.id) {
        await onTaskMove(activeId, { status: overColumn.id });
      }
      setActiveId(null);
      return;
    }

    // 2. Dropped over a task
    const overTask = tasks.find((t: any) => t.id === overId);
    if (overTask) {
      if (activeTask.status !== overTask.status) {
        // Move to different column
        await onTaskMove(activeId, { status: overTask.status });
      } else {
        // Reorder within same column
        const colTasks = tasks
          .filter((t: any) => t.status === activeTask.status)
          .sort((a: any, b: any) => a.position - b.position);

        const oldIndex = colTasks.findIndex((t: any) => t.id === activeId);
        const newIndex = colTasks.findIndex((t: any) => t.id === overId);

        if (oldIndex !== newIndex) {
          const prevId = oldIndex > 0 ? colTasks[oldIndex - 1].id : null;
          const nextId = newIndex < colTasks.length - 1 ? colTasks[newIndex + 1].id : null;
          await onTaskMove(activeId, { prevId, nextId });
        }
      }
      setActiveId(null);
    }
  };

  return (
    <div className="w-full overflow-x-auto pb-4">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-6 min-w-max">
          {columns.map((col) => (
            <Column
              key={col.id}
              id={col.id}
              title={col.title}
              tasks={tasks.filter((t: any) => t.status === col.id)}
              onTaskMove={onTaskMove}
              onTaskClick={onTaskClick}
            />
          ))}
        </div >
        <DragOverlay>
          {activeId ? (
            <div className="p-3 bg-white border rounded-lg shadow-xl opacity-90 cursor-grabbing">
              <div className="text-sm font-medium text-slate-700">
                {tasks.find((t: any) => t.id === activeId)?.title}
              </div >
            </div >
          ) : null}
        </DragOverlay>
      </DndContext>
    </div >
  );
};

export default KanbanBoard;
