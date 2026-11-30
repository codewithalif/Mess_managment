'use client';

import React, { useEffect, useState } from 'react';
import { Calendar, Minus, Plus, Save, CheckCircle2 } from 'lucide-react';
import { useMess } from '@/context/MessContext';
import { formatBengaliDate, getEntryTotalMeals } from '@/lib/accounting';
import { PageHeader } from '@/components/PageHeader';

interface DayMealDraft {
  breakfast: number;
  lunch: number;
  dinner: number;
}

export default function MealsPage() {
  const { members, meals, summary, todayDate, isLoggedIn, upsertMealsForDate } =
    useMess();
  const [selectedDate, setSelectedDate] = useState(todayDate);
  const [drafts, setDrafts] = useState<Record<string, DayMealDraft>>({});
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);

  const activeMembers = members.filter((m) => m.isActive);

  // Sync local drafts whenever selectedDate or meals from DB change
  useEffect(() => {
    const initial: Record<string, DayMealDraft> = {};
    activeMembers.forEach((member) => {
      const found = meals.find(
        (m) => m.memberId === member.id && m.date === selectedDate
      );
      initial[member.id] = {
        breakfast: found?.breakfast ?? 0,
        lunch: found?.lunch ?? 0,
        dinner: found?.dinner ?? 0,
      };
    });
    setDrafts(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDate, meals, members]);

  const getMemberDayEntry = (memberId: string): DayMealDraft => {
    return drafts[memberId] ?? { breakfast: 0, lunch: 0, dinner: 0 };
  };

  const updateDraft = (
    memberId: string,
    field: 'breakfast' | 'lunch' | 'dinner',
    value: number
  ) => {
    const safeValue = Math.max(0, value);
    setDrafts((prev) => ({
      ...prev,
      [memberId]: {
        ...(prev[memberId] ?? { breakfast: 0, lunch: 0, dinner: 0 }),
        [field]: safeValue,
      },
    }));
  };

  const handleSaveAll = async () => {
    setSaving(true);
    setSavedMsg(false);
    try {
      const entries = activeMembers.map((m) => {
        const d = getMemberDayEntry(m.id);
        return {
          memberId: m.id,
          breakfast: d.breakfast,
          lunch: d.lunch,
          dinner: d.dinner,
        };
      });
      await upsertMealsForDate(selectedDate, entries);
      setSavedMsg(true);
      setTimeout(() => setSavedMsg(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  const getMemberMonthlyMeals = (memberId: string) => {
    return meals
      .filter((m) => m.memberId === memberId)
      .reduce((sum, m) => sum + getEntryTotalMeals(m), 0);
  };

  const dailyBreakfast = activeMembers.reduce(
    (sum, member) => sum + getMemberDayEntry(member.id).breakfast,
    0
  );
  const dailyLunch = activeMembers.reduce(
    (sum, member) => sum + getMemberDayEntry(member.id).lunch,
    0
  );
  const dailyDinner = activeMembers.reduce(
    (sum, member) => sum + getMemberDayEntry(member.id).dinner,
    0
  );
  const dailyTotal = dailyBreakfast + dailyLunch + dailyDinner;

  return (
    <div>
      <PageHeader
        title="মিল হিসাব"
        description="তারিখ অনুযায়ী সকাল, দুপুর ও রাতের মিল যোগ বা পরিবর্তন করে সংরক্ষণ করুন"
        action={
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2 shadow-xs">
              <Calendar className="w-4 h-4 text-emerald-600" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="text-sm font-medium text-slate-800 focus:outline-none"
              />
            </div>
            {isLoggedIn && (
              <button
                type="button"
                onClick={handleSaveAll}
                disabled={saving}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 disabled:opacity-60 transition-colors"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'সংরক্ষণ হচ্ছে...' : 'মিল সংরক্ষণ করুন'}</span>
              </button>
            )}
          </div>
        }
      />

      {savedMsg && (
        <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-700 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{formatBengaliDate(selectedDate)}-এর সকল মিল সফলভাবে সংরক্ষিত হয়েছে!</span>
        </div>
      )}

      {/* Daily & Monthly Summary Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-xs text-slate-500">নির্বাচিত তারিখের মোট মিল</p>
              <p
                className="text-sm font-semibold text-slate-800"
                suppressHydrationWarning
              >
                {formatBengaliDate(selectedDate)}
              </p>
            </div>
            <span className="text-2xl font-bold text-emerald-600">
              {dailyTotal}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-slate-100 text-center">
            <div className="bg-amber-50/70 rounded-xl py-2 px-2">
              <p className="text-[11px] text-amber-700 font-medium">সকাল মোট</p>
              <p className="text-base font-bold text-slate-900">{dailyBreakfast}</p>
            </div>
            <div className="bg-emerald-50/70 rounded-xl py-2 px-2">
              <p className="text-[11px] text-emerald-700 font-medium">দুপুর মোট</p>
              <p className="text-base font-bold text-slate-900">{dailyLunch}</p>
            </div>
            <div className="bg-blue-50/70 rounded-xl py-2 px-2">
              <p className="text-[11px] text-blue-700 font-medium">রাত মোট</p>
              <p className="text-base font-bold text-slate-900">{dailyDinner}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500">চলতি মাসের সর্বমোট মিল</p>
            <p className="text-sm font-semibold text-slate-800">
              সকল সদস্যের মিল
            </p>
          </div>
          <span className="text-2xl font-bold text-slate-900">
            {summary.totalMeals}
          </span>
        </div>
      </div>

      {/* Meal Matrix Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3.5 px-4">সদস্যের নাম</th>
                <th className="py-3.5 px-4 text-center">সকাল</th>
                <th className="py-3.5 px-4 text-center">দুপুর</th>
                <th className="py-3.5 px-4 text-center">রাত</th>
                <th className="py-3.5 px-4 text-right">দিনের মোট</th>
                <th className="py-3.5 px-4 text-right">মাসের মোট</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {activeMembers.map((member) => {
                const entry = getMemberDayEntry(member.id);
                const daySum = entry.breakfast + entry.lunch + entry.dinner;
                const monthSum = getMemberMonthlyMeals(member.id);

                return (
                  <tr key={member.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4 font-semibold text-slate-900">
                      <div className="flex items-center gap-2">
                        <span>{member.name}</span>
                        {member.roomNumber && (
                          <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[11px] font-semibold">
                            রুম: {member.roomNumber}
                          </span>
                        )}
                      </div>
                    </td>
                    {(['breakfast', 'lunch', 'dinner'] as const).map(
                      (mealType) => {
                        const step = mealType === 'breakfast' ? 0.5 : 1;
                        return (
                          <td key={mealType} className="py-3.5 px-4">
                            <div className="flex items-center justify-center gap-2">
                              {isLoggedIn && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateDraft(
                                      member.id,
                                      mealType,
                                      entry[mealType] - step
                                    )
                                  }
                                  className="w-7 h-7 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100"
                                  aria-label="কমান"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                              )}
                              <span className="w-7 text-center font-bold text-slate-800">
                                {entry[mealType]}
                              </span>
                              {isLoggedIn && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateDraft(
                                      member.id,
                                      mealType,
                                      entry[mealType] + step
                                    )
                                  }
                                  className="w-7 h-7 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 hover:bg-emerald-100"
                                  aria-label="বাড়ান"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        );
                      }
                    )}
                    <td className="py-3.5 px-4 text-right font-bold text-emerald-600">
                      {daySum}
                    </td>
                    <td className="py-3.5 px-4 text-right font-semibold text-slate-700">
                      {monthSum}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
