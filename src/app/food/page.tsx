'use client';

import React, { useState } from 'react';
import { ChefHat, Pencil, Trash2, Coffee, Sun, Moon } from 'lucide-react';
import { useMess } from '@/context/MessContext';
import { formatBengaliDate } from '@/lib/accounting';
import { PageHeader } from '@/components/PageHeader';
import { DailyFoodMenu } from '@/types/mess';

export default function DailyFoodPage() {
  const { foodMenus, todayDate, isLoggedIn, upsertFoodMenu, deleteFoodMenu } =
    useMess();

  const [date, setDate] = useState(todayDate);
  const [breakfast, setBreakfast] = useState('');
  const [lunch, setLunch] = useState('');
  const [dinner, setDinner] = useState('');

  const sortedMenus = [...foodMenus].sort((a, b) =>
    b.date.localeCompare(a.date)
  );

  const handleEdit = (menu: DailyFoodMenu) => {
    setDate(menu.date);
    setBreakfast(menu.breakfast);
    setLunch(menu.lunch);
    setDinner(menu.dinner);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || (!breakfast.trim() && !lunch.trim() && !dinner.trim())) return;

    upsertFoodMenu({
      date,
      breakfast: breakfast.trim(),
      lunch: lunch.trim(),
      dinner: dinner.trim(),
    });
    setBreakfast('');
    setLunch('');
    setDinner('');
  };

  return (
    <div>
      <PageHeader
        title="দৈনিক খাবার"
        description="প্রতিদিনের সকাল, দুপুর ও রাতের খাবারের মেনু সংরক্ষণ করুন"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Add / Update Food Menu Form */}
        {isLoggedIn && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs h-fit">
          <h2 className="text-base font-bold text-slate-900 mb-4">
            খাবারের মেনু যোগ / আপডেট করুন
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                তারিখ
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                সকালের নাস্তা
              </label>
              <input
                type="text"
                value={breakfast}
                onChange={(e) => setBreakfast(e.target.value)}
                placeholder="যেমন: পরোটা, ডিম ভাজি ও চা"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                দুপুরের খাবার
              </label>
              <input
                type="text"
                value={lunch}
                onChange={(e) => setLunch(e.target.value)}
                placeholder="যেমন: ভাত, রুই মাছ ও ডাল"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                রাতের খাবার
              </label>
              <input
                type="text"
                value={dinner}
                onChange={(e) => setDinner(e.target.value)}
                placeholder="যেমন: ভাত, মুরগির মাংস ও সবজি"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 transition-colors"
            >
              <ChefHat className="w-4 h-4" />
              <span>মেনু সংরক্ষণ করুন</span>
            </button>
          </form>
        </div>
        )}

        {/* Food Menu List */}
        <div className={`${isLoggedIn ? 'lg:col-span-2' : 'lg:col-span-3'} space-y-4`}>
          {sortedMenus.map((menu) => (
            <div
              key={menu.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-bold text-slate-900">
                  {formatBengaliDate(menu.date)}
                </span>
                {isLoggedIn && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleEdit(menu)}
                      className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-blue-600"
                      title="সম্পাদনা করুন"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteFoodMenu(menu.id)}
                      className="p-2 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                      title="মুছে ফেলুন"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-100">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 mb-1">
                    <Coffee className="w-3.5 h-3.5" />
                    <span>সকাল</span>
                  </div>
                  <p className="text-sm text-slate-800">
                    {menu.breakfast || '—'}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-100">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 mb-1">
                    <Sun className="w-3.5 h-3.5" />
                    <span>দুপুর</span>
                  </div>
                  <p className="text-sm text-slate-800">{menu.lunch || '—'}</p>
                </div>

                <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-100">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-700 mb-1">
                    <Moon className="w-3.5 h-3.5" />
                    <span>রাত</span>
                  </div>
                  <p className="text-sm text-slate-800">{menu.dinner || '—'}</p>
                </div>
              </div>
            </div>
          ))}

          {sortedMenus.length === 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500 text-sm">
              এখনো কোনো খাবারের মেনু যোগ করা হয়নি।
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
