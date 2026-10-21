'use client';
import React, { useState, useEffect } from 'react';
import { CheckCircle, Clock, Trash2, MessageSquare } from 'lucide-react';

export default function InboxPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/v1/notifications');
      const data = await res.json();
      setNotifications(data.notifications);
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const markAsRead = async (id: string) => {
    try {
      await fetch(`/api/v1/notifications/${id}/read`, { method: 'PATCH' });
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, readAt: new Date().toISOString() } : n));
    } catch (err) {
      console.error('Failed to mark as read:', err);
    }
  };

  if (isLoading) return <div className="flex items-center justify-center h-screen text-gray-500">Loading inbox...</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <header className="mb-8 flex justify-between items-center">
          <h1 className="text-3xl font-bold text-slate-900">Notifications Inbox</h1>
          <button
            onClick={() => {
              setNotifications(notifications.filter(n => n.readAt !== null));
              fetchNotifications();
            }}
            className="text-sm text-indigo-600 hover:text-indigo-800 font-medium"
          >
            Mark all as read
          </button>
        </header>

        <div className="space-y-3">
          {notifications.length > 0 ? (
            notifications.map(n => (
              <div
                key={n.id}
                className={`p-4 bg-white rounded-xl border shadow-sm flex items-center justify-between transition-all ${n.readAt ? 'opacity-60' : 'border-indigo-200 ring-1 ring-indigo-100'}`}
              >
                <div className="flex items-start gap-4">
                  <div className={`p-2 rounded-full ${n.type === 'mentioned' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'}`}>
                    {n.type === 'mentioned' ? <MessageSquare size={18} /> : <Clock size={18} />}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900">{n.payload?.message || 'New notification'}</p>
                    <p className="text-xs text-slate-400 mt-1">
                      {new Date(n.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
                {!n.readAt && (
                  <button
                    onClick={() => markAsRead(n.id)}
                    className="p-2 hover:bg-gray-100 rounded-full text-gray-400 hover:text-indigo-600 transition-colors"
                  >
                    <CheckCircle size={18} />
                  </button>
                )}
              </div>
            ))
          ) : (
            <div className="text-center py-20">
              <div className="inline-flex p-4 bg-gray-100 rounded-full text-gray-400 mb-4">
                <Bell size={32} />
              </div>
              <p className="text-slate-500">All caught up! No new notifications.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Bell({ size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>;
}

