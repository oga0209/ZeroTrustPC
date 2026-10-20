'use client';

import React from 'react';
import { User } from 'lucide-react';
import NotificationBell from './NotificationBell';
import { useAuth } from '@/hooks/useAuth';

const Header = () => {
  const { user } = useAuth();

  return (
    <header className="h-16 border-b bg-white flex items-center justify-between px-6">
      <div className="text-lg font-semibold text-slate-800">ZeroTrustPC</div >
      <div className="flex items-center gap-4">
        <NotificationBell />
        <div className="flex items-center gap-2 p-1 pr-3 rounded-full border hover:bg-slate-50 transition-colors cursor-pointer">
          <div className="w-8 h-8 bg-indigo-500 rounded-full flex items-center justify-center text-white">
            <User size={16} />
          </div >
          <span className="text-sm font-medium text-slate-700">
            {user ? user.name : 'Guest'}
          </span >
        </div >
      </div >
    </header>
  );
};

export default Header;
