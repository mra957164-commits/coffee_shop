import React, { useState } from 'react';
import { Settings as SettingsIcon, CreditCard, Tag } from 'lucide-react';
import BakongSetupForm from '../components/settings/BakongSetupForm';
import CategoryManager from '../components/settings/CategoryManager';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('categories'); // 'categories' | 'payments'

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
              <p className="text-sm text-slate-500">Configure categories and payment gateways</p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex items-center gap-2 mt-4">
            <button
              onClick={() => setActiveTab('categories')}
              className={`px-4 py-2 rounded-xl font-bold text-sm transition flex items-center gap-2 ${activeTab === 'categories'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
            >
              <Tag className="w-4 h-4" />
              Categories
            </button>
            <button
              onClick={() => setActiveTab('payments')}
              className={`px-4 py-2 rounded-xl font-bold text-sm transition flex items-center gap-2 ${activeTab === 'payments'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
            >
              <CreditCard className="w-4 h-4" />
              Payment Gateway
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {activeTab === 'categories' && <CategoryManager />}
        {activeTab === 'payments' && <BakongSetupForm />}
      </div>
    </div>
  );
}
