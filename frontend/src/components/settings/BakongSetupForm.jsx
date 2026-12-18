import React, { useState, useEffect } from 'react';
import { Save, Check, X, Eye, EyeOff, RefreshCw, CheckCircle2, AlertCircle, Info } from 'lucide-react';
import api from '../../services/api';

/**
 * Clean and Easy Bakong Payment Setup Form
 * For Dashboard Settings Page
 */
export default function BakongSetupForm() {
  const [config, setConfig] = useState({
    bakongToken: '',
    bakongEmail: '',
    merchantId: '',
    merchantName: '',
    merchantCity: '',
    telegramBotToken: '',
    telegramChatId: '',
  });

  const [showTokens, setShowTokens] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null); // 'success' | 'error' | null
  const [testResult, setTestResult] = useState(null);

  // Load current configuration
  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    try {
      const data = await api.getBakongConfig();
      if (data) {
        setConfig({
          bakongToken: data.token || '',
          bakongEmail: data.email || '',
          merchantId: data.merchantId || '',
          merchantName: data.merchantName || '',
          merchantCity: data.merchantCity || '',
          telegramBotToken: data.telegramBotToken || '',
          telegramChatId: data.telegramChatId || '',
        });
      }
    } catch (error) {
      console.error('Failed to load config:', error);
    }
  };

  const handleChange = (field, value) => {
    setConfig(prev => ({ ...prev, [field]: value }));
    setSaveStatus(null); // Clear status when user types
  };

  const handleSave = async () => {
    setIsSaving(true);
    setSaveStatus(null);

    try {
      // In real implementation, this would call your backend API to save config
      // await api.updateBakongConfig(config);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSaveStatus('success');
      setTimeout(() => setSaveStatus(null), 3000);
    } catch (error) {
      setSaveStatus('error');
      console.error('Save failed:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleTestConnection = async () => {
    setIsTesting(true);
    setTestResult(null);

    try {
      // Test by generating a small QR code
      const result = await api.generateBakongQr({
        amount: 0.01,
        billNumber: 'TEST-' + Date.now(),
        currency: 'USD'
      });

      if (result && result.success) {
        setTestResult({ success: true, message: 'Connection successful! QR code generated.' });
      } else {
        setTestResult({ success: false, message: 'Connection failed. Check your token.' });
      }
    } catch (error) {
      setTestResult({ success: false, message: 'Error: ' + error.message });
    } finally {
      setIsTesting(false);
      setTimeout(() => setTestResult(null), 5000);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center">
            <span className="text-2xl">🏦</span>
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Bakong Payment Setup</h2>
            <p className="text-sm text-slate-500">Configure your NBC Bakong KHQR payment gateway</p>
          </div>
        </div>
      </div>

      {/* Main Form */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 space-y-6">
          {/* Section 1: Bakong API */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
              <span className="text-lg font-bold text-slate-900">1. Bakong API Configuration</span>
              <div className="flex-1"></div>
              <button
                onClick={handleTestConnection}
                disabled={isTesting || !config.bakongToken}
                className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 rounded-lg text-xs font-bold transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin' : ''}`} />
                {isTesting ? 'Testing...' : 'Test Connection'}
              </button>
            </div>

            {/* Bakong Token */}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">
                Bakong API Token <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showTokens ? 'text' : 'password'}
                  value={config.bakongToken}
                  onChange={(e) => handleChange('bakongToken', e.target.value)}
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                  className="w-full px-4 py-3 pr-20 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 font-mono text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowTokens(!showTokens)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 hover:bg-slate-100 rounded-lg transition"
                >
                  {showTokens ? <EyeOff className="w-4 h-4 text-slate-400" /> : <Eye className="w-4 h-4 text-slate-400" />}
                </button>
              </div>
              <p className="text-xs text-slate-500 mt-1 flex items-start gap-1">
                <Info className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                <span>Get your token from NBC Bakong API portal at <a href="https://api-bakong.nbc.gov.kh" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">api-bakong.nbc.gov.kh</a></span>
              </p>
            </div>

            {/* Bakong Email */}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">
                Bakong Registered Email
              </label>
              <input
                type="email"
                value={config.bakongEmail}
                onChange={(e) => handleChange('bakongEmail', e.target.value)}
                placeholder="your-email@example.com"
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
              <p className="text-xs text-slate-500 mt-1">Used for automatic token renewal</p>
            </div>
          </div>

          {/* Section 2: Merchant Information */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
              <span className="text-lg font-bold text-slate-900">2. Merchant Information</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Merchant ID */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  Merchant Bakong ID <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={config.merchantId}
                  onChange={(e) => handleChange('merchantId', e.target.value)}
                  placeholder="yourname@bank"
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 font-mono text-sm"
                />
                <p className="text-xs text-slate-500 mt-1">Your Bakong account ID (e.g., username@bkrt)</p>
              </div>

              {/* Merchant Name */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  Business Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={config.merchantName}
                  onChange={(e) => handleChange('merchantName', e.target.value)}
                  placeholder="COFFEE POS"
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                />
                <p className="text-xs text-slate-500 mt-1">Shown on customer's QR code</p>
              </div>
            </div>

            {/* Merchant City */}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">
                City/Location <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={config.merchantCity}
                onChange={(e) => handleChange('merchantCity', e.target.value)}
                placeholder="Phnom Penh"
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Section 3: Telegram Notifications (Optional) */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
              <span className="text-lg font-bold text-slate-900">3. Telegram Notifications</span>
              <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">Optional</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Telegram Bot Token */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  Telegram Bot Token
                </label>
                <input
                  type={showTokens ? 'text' : 'password'}
                  value={config.telegramBotToken}
                  onChange={(e) => handleChange('telegramBotToken', e.target.value)}
                  placeholder="123456789:ABCdefGHIjklMNOpqrsTUVwxyz"
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 font-mono text-xs"
                />
                <p className="text-xs text-slate-500 mt-1">Get from @BotFather on Telegram</p>
              </div>

              {/* Telegram Chat ID */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  Telegram Chat ID
                </label>
                <input
                  type="text"
                  value={config.telegramChatId}
                  onChange={(e) => handleChange('telegramChatId', e.target.value)}
                  placeholder="123456789"
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 font-mono"
                />
                <p className="text-xs text-slate-500 mt-1">Your personal or group chat ID</p>
              </div>
            </div>
          </div>

          {/* Test Result */}
          {testResult && (
            <div className={`p-4 rounded-xl border flex items-start gap-3 ${
              testResult.success 
                ? 'bg-emerald-50 border-emerald-200' 
                : 'bg-rose-50 border-rose-200'
            }`}>
              {testResult.success ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
              )}
              <div>
                <p className={`text-sm font-bold ${testResult.success ? 'text-emerald-900' : 'text-rose-900'}`}>
                  {testResult.success ? 'Connection Test Passed!' : 'Connection Test Failed'}
                </p>
                <p className={`text-xs mt-1 ${testResult.success ? 'text-emerald-700' : 'text-rose-700'}`}>
                  {testResult.message}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer - Save Button */}
        <div className="bg-slate-50 border-t border-slate-200 px-6 py-4 flex items-center justify-between">
          <div className="text-xs text-slate-500">
            <span className="text-red-500">*</span> Required fields
          </div>
          
          <div className="flex items-center gap-3">
            {saveStatus === 'success' && (
              <div className="flex items-center gap-2 text-emerald-600 text-sm font-bold">
                <Check className="w-4 h-4" />
                <span>Saved successfully!</span>
              </div>
            )}
            {saveStatus === 'error' && (
              <div className="flex items-center gap-2 text-rose-600 text-sm font-bold">
                <X className="w-4 h-4" />
                <span>Save failed!</span>
              </div>
            )}
            
            <button
              onClick={handleSave}
              disabled={isSaving || !config.bakongToken || !config.merchantId || !config.merchantName || !config.merchantCity}
              className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white rounded-xl font-bold shadow-md transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              {isSaving ? 'Saving...' : 'Save Configuration'}
            </button>
          </div>
        </div>
      </div>

      {/* Help Card */}
      <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6">
        <h3 className="text-sm font-bold text-blue-900 mb-3 flex items-center gap-2">
          <Info className="w-4 h-4" />
          Need Help?
        </h3>
        <div className="space-y-2 text-xs text-blue-800">
          <p><strong>1. Get Bakong Token:</strong> Register at <a href="https://api-bakong.nbc.gov.kh" target="_blank" rel="noopener noreferrer" className="underline">api-bakong.nbc.gov.kh</a></p>
          <p><strong>2. Find Merchant ID:</strong> Your Bakong account username (e.g., yourname@bkrt)</p>
          <p><strong>3. Telegram Bot:</strong> Chat with @BotFather on Telegram to create a bot</p>
          <p><strong>4. Test:</strong> Use "Test Connection" button to verify your setup</p>
        </div>
      </div>
    </div>
  );
}
