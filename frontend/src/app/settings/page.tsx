'use client';

import React from 'react';
import { User, Bell, Shield, Lock, Globe } from 'lucide-react';

export default function SettingsPage() {
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Settings</h1>
        <p className="text-slate-500">Manage your account and application preferences.</p>
      </header>

      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h2 className="text-xl font-semibold mb-6">Account Settings</h2>

          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-full">
                <User size={24} />
              </div>
              <div className="flex-1">
                <h3 className="font-medium text-slate-900">Profile Information</h3>
                <p className="text-sm text-slate-500">Update your name, email, and avatar.</p>
              </div>
              <button className="px-4 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                Edit
              </button>
            </div>

            <div className="flex items-center gap-4">
              <div className="p-3 bg-amber-50 text-amber-600 rounded-full">
                <Bell size={24} />
              </div>
              <div className="flex-1">
                <h3 className="font-medium text-slate-900">Notifications</h3>
                <p className="text-sm text-slate-500">Manage how and when you receive alerts.</p>
              </div>
              <button className="px-4 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                Configure
              </button>
            </div>

            <div className="flex items-center gap-4">
              <div className="p-3 bg-slate-50 text-slate-600 rounded-full">
                <Shield size={24} />
              </div>
              <div className="flex-1">
                <h3 className="font-medium text-slate-900">Security</h3>
                <p className="text-sm text-slate-500">Update password and manage two-factor authentication.</p>
              </div>
              <button className="px-4 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                Manage
              </button>
            </div>

            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-full">
                <Globe size={24} />
              </div>
              <div className="flex-1">
                <h3 className="font-medium text-slate-900">Language & Region</h3>
                <p className="text-sm text-slate-500">Set your preferred language and timezone.</p>
              </div>
              <button className="px-4 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                Edit
              </button>
            </div>
          </div>
        </div>

        <div className="bg-red-50 rounded-xl border border-red-100 p-6">
          <h2 className="text-lg font-semibold text-red-800 mb-4">Danger Zone</h2>
          <p className="text-sm text-red-600 mb-6">Once you delete your account, there is no going back. Please be certain.</p>
          <button className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium">
            Delete Account
          </button>
        </div>
      </div>
    </div>
  );
}
