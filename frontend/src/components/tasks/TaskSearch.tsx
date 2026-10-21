'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Search, User, Clock, Tag, Loader2, X } from 'lucide-react';
import { useTasks, Task } from '@/hooks/useTasks';
import { useRouter } from 'next/navigation';

interface TaskSearchProps {
  onTaskClick: (id: string) => void;
}

const TaskSearch = ({ onTaskClick }: TaskSearchProps) => {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [results, setResults] = useState<Task[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const { fetchTasks } = useTasks();
  const router = useRouter();

  // Debounce the query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  // Perform search
  useEffect(() => {
    const performSearch = async () => {
      if (!debouncedQuery.trim()) {
        setResults([]);
        setShowResults(false);
        return;
      }

      setIsSearching(true);
      try {
        // Using 'combined' scope to search across everything the user can see
        const searchResults = await fetchTasks({ q: debouncedQuery, scope: 'combined' });
        setResults(searchResults);
        setShowResults(true);
      } catch (err) {
        console.error('Search failed:', err);
        setResults([]);
      } finally {
        setIsSearching(false);
      }
    };

    performSearch();
  }, [debouncedQuery, fetchTasks]);

  const handleSelectTask = (id: string) => {
    onTaskClick(id);
    setShowResults(false);
    setQuery('');
  };

  const handleClear = () => {
    setQuery('');
    setDebouncedQuery('');
    setResults([]);
    setShowResults(false);
  };

  return (
    <div className="relative w-full max-w-md">
      <div className="relative group">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
        </div>
        <input
          type="text"
          className="block w-full pl-10 pr-10 py-2.5 border border-slate-200 rounded-xl leading-5 bg-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent sm:text-sm transition-all shadow-sm"
          placeholder="Search tasks by name..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => {
            if (results.length > 0) setShowResults(true);
          }}
        />
        {query && (
          <button
            onClick={handleClear}
            className="absolute inset-y-0 right-0 pr-3 flex items-center"
          >
            <X className="h-5 w-5 text-slate-400 hover:text-slate-600" />
          </button>
        )}
      </div>

      {/* Results Dropdown */}
      {showResults && (
        <div className="absolute z-50 mt-2 w-full bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden">
          {isSearching ? (
            <div className="flex items-center justify-center py-10 text-slate-500">
              <Loader2 className="animate-spin h-6 w-6 mr-2" />
              <span>Searching...</span>
            </div>
          ) : results.length > 0 ? (
            <div className="max-h-80 overflow-y-auto">
              <div className="px-4 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider bg-slate-50">
                Search Results
              </div>
              {results.map((task) => (
                <button
                  key={task.id}
                  onClick={() => handleSelectTask(task.id)}
                  className="w-full text-left px-4 py-3 hover:bg-indigo-50 transition-colors border-b border-slate-50 last:border-0 flex flex-col gap-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-900 truncate">{task.title}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                      task.status === 'done' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                    }`}>
                      {task.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-slate-500">
                    <div className="flex items-center gap-1">
                      <User size={12} />
                      <span>{task.assignee?.name || 'Unassigned'}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Tag size={12} />
                      <span className="capitalize">{task.priority}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          ) : debouncedQuery && !isSearching ? (
            <div className="py-10 text-center text-slate-500">
              No tasks found for "{debouncedQuery}"
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
};

export default TaskSearch;

