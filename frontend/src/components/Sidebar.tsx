import React from 'react';
import { LayoutDashboard, FolderKanban, Users, Settings, Building2 } from 'lucide-react';

const Sidebar = () => {
  const menuItems = [
    { icon: <LayoutDashboard size={20} />, label: 'Home', href: '/' },
    { icon: <FolderKanban size={20} />, label: 'My Tasks', href: '/my-tasks' },
    { icon: <Building2 size={20} />, label: 'Workspaces', href: '/workspaces' },
    { icon: <Users size={20} />, label: 'Teams', href: '/teams' },
    { icon: <Settings size={20} />, label: 'Settings', href: '/settings' },
  ];

  return (
    <aside className="w-64 h-screen bg-gray-900 text-white flex flex-col p-4">
      <div className="text-xl font-bold mb-8 px-2">ZeroTrustPC</div>
      <nav className="flex-1 space-y-2">
        {menuItems.map((item) => (
          <a
            key={item.label}
            href={item.href}
            className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-800 transition-colors"
          >
            {item.icon}
            <span>{item.label}</span>
          </a>
        ))}
      </nav>
      <div className="mt-auto pt-4 border-t border-gray-800 text-sm px-2 text-gray-400">
        v0.1.0-beta
      </div>
    </aside>
  );
};

export default Sidebar;

