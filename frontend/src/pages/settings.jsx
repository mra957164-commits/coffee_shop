import React from 'react';
import { Settings as SettingsIcon } from 'lucide-react';
import BakongSetupForm from '../components/settings/BakongSetupForm';

export default function SettingsPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center">
              <SettingsIcon className="w-5 h-5 text-slate-700" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900">System Settings</h1>
              <p className="text-sm text-slate-500">Configure payment gateways and integrations</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <BakongSetupForm />
      </div>
    </div>
  );
}
