'use client';
import React, { useState, useEffect } from 'react';
import { Bell } from 'lucide-react';
import { apiRequest } from '@/lib/api';

interface UnreadCountResponse {
  count: number;
}

export default function NotificationBell() {
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchUnreadCount = async () => {
    try {
      const data = await apiRequest<UnreadCountResponse>('/notifications/unread-count');
      setUnreadCount(data.count);
    } catch (err) {
      console.error('Failed to fetch unread count:', err);
    }
  };

  useEffect(() => {
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 60000); // Poll every minute
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative p-2 cursor-pointer hover:bg-gray-100 rounded-full transition-colors" onClick={() => window.location.href = '/inbox'}>
      <Bell size={20} className="text-gray-600" />
      {unreadCount > 0 && (
        <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
          {unreadCount > 9 ? '9+' : unreadCount}
        </span>
      )}
    </div >
  );
}
