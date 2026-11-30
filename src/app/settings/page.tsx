'use client';

import React, { useState } from 'react';
import { Save, CheckCircle2 } from 'lucide-react';
import { useMess } from '@/context/MessContext';
import { PageHeader } from '@/components/PageHeader';

export default function SettingsPage() {
  const { settings, updateSettings } = useMess();

  const [messName, setMessName] = useState(settings.messName);
  const [managerName, setManagerName] = useState(settings.managerName);
  const [managerPhone, setManagerPhone] = useState(settings.managerPhone);
  const [currentMonth, setCurrentMonth] = useState(settings.currentMonth);
  const [address, setAddress] = useState(settings.address);
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      messName: messName.trim(),
      managerName: managerName.trim(),
      managerPhone: managerPhone.trim(),
      currentMonth,
      address: address.trim(),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div>
      <PageHeader
        title="সেটিংস"
        description="মেসের সাধারণ তথ্য, ম্যানেজার এবং চলতি মাসের সেটিংস"
      />

      <div className="max-w-2xl bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              মেসের নাম
            </label>
            <input
              type="text"
              required
              value={messName}
              onChange={(e) => setMessName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                ম্যানেজারের নাম
              </label>
              <input
                type="text"
                required
                value={managerName}
                onChange={(e) => setManagerName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                ম্যানেজারের ফোন নম্বর
              </label>
              <input
                type="text"
                required
                value={managerPhone}
                onChange={(e) => setManagerPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                চলতি মাস
              </label>
              <input
                type="month"
                required
                value={currentMonth}
                onChange={(e) => setCurrentMonth(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                মেসের ঠিকানা
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="pt-2 flex items-center gap-3">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>সেটিংস সংরক্ষণ করুন</span>
            </button>

            {saved && (
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600">
                <CheckCircle2 className="w-4 h-4" />
                <span>সফলভাবে সংরক্ষিত হয়েছে!</span>
              </span>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
