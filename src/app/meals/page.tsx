'use client';

import React, { useState } from 'react';
import { Calendar, Minus, Plus } from 'lucide-react';
import { useMess } from '@/context/MessContext';
import { formatBengaliDate, getEntryTotalMeals } from '@/lib/accounting';
import { PageHeader } from '@/components/PageHeader';

export default function MealsPage() {
  const { members, meals, summary, todayDate, isLoggedIn, upsertMeal } =
    useMess();
  const [selectedDate, setSelectedDate] = useState(todayDate);

  const activeMembers = members.filter((m) => m.isActive);

  const getMemberDayEntry = (memberId: string) => {
    return (
      meals.find((m) => m.memberId === memberId && m.date === selectedDate) ?? {
        breakfast: 0,
        lunch: 0,
        dinner: 0,
      }
    );
  };

  const getMemberMonthlyMeals = (memberId: string) => {
    return meals
      .filter((m) => m.memberId === memberId)
      .reduce((sum, m) => sum + getEntryTotalMeals(m), 0);
  };

  const dailyTotal = activeMembers.reduce((sum, member) => {
    const entry = getMemberDayEntry(member.id);
    return sum + entry.breakfast + entry.lunch + entry.dinner;
  }, 0);

  return (
    <div>
      <PageHeader
        title="মিল হিসাব"
        description="তারিখ অনুযায়ী সকাল, দুপুর ও রাতের মিল যোগ বা পরিবর্তন করুন"
        action={
          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2 shadow-xs">
            <Calendar className="w-4 h-4 text-emerald-600" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="text-sm font-medium text-slate-800 focus:outline-none"
            />
          </div>
        }
      />

      {/* Daily & Monthly Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500">নির্বাচিত তারিখের মোট মিল</p>
            <p className="text-sm font-semibold text-slate-800">
              {formatBengaliDate(selectedDate)}
            </p>
          </div>
          <span className="text-2xl font-bold text-emerald-600">
            {dailyTotal}
          </span>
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
                      {member.name}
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
                                    upsertMeal(
                                      member.id,
                                      selectedDate,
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
                                    upsertMeal(
                                      member.id,
                                      selectedDate,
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
