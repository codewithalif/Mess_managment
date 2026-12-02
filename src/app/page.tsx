'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import {
  Users,
  UtensilsCrossed,
  Wallet,
  ShoppingBasket,
  Receipt,
  Calculator,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
} from 'lucide-react';
import { useMess } from '@/context/MessContext';
import {
  formatBDT,
  formatBengaliDate,
  formatBengaliMonth,
  getEntryTotalMeals,
} from '@/lib/accounting';
import { PageHeader } from '@/components/PageHeader';
import { StatCard } from '@/components/StatCard';

export default function DashboardPage() {
  const {
    summary,
    memberSummaries,
    meals,
    deposits,
    bazarRecords,
    otherExpenses,
    members,
    settings,
    todayDate,
    isLoggedIn,
    displayMoney,
  } = useMess();

  // Simple 5-day meal chart data
  const dailyMealChart = useMemo(() => {
    const dates = Array.from(new Set(meals.map((m) => m.date)))
      .sort()
      .slice(-5);
    const maxMeals = Math.max(
      1,
      ...dates.map((d) =>
        meals
          .filter((m) => m.date === d)
          .reduce((sum, m) => sum + getEntryTotalMeals(m), 0)
      )
    );
    return dates.map((date) => {
      const count = meals
        .filter((m) => m.date === date)
        .reduce((sum, m) => sum + getEntryTotalMeals(m), 0);
      return {
        date,
        label: formatBengaliDate(date).split(',')[0],
        count,
        percent: Math.round((count / maxMeals) * 100),
      };
    });
  }, [meals]);

  // Recent activities combined from deposits, bazar, and other expenses
  const recentActivities = useMemo(() => {
    const memberMap = new Map(members.map((m) => [m.id, m.name]));
    const items = [
      ...deposits.map((d) => ({
        id: d.id,
        date: d.date,
        title: `${memberMap.get(d.memberId) ?? 'সদস্য'} টাকা জমা দিয়েছেন`,
        subtitle: d.note || 'জমা',
        amount: `+${displayMoney(d.amount)}`,
        tone: 'text-emerald-600 bg-emerald-50',
      })),
      ...bazarRecords.map((b) => {
        const room = members.find((m) => m.name === b.buyerName)?.roomNumber;
        return {
          id: b.id,
          date: b.date,
          title: `বাজার করেছেন: ${b.buyerName}${room ? ` (রুম: ${room})` : ''}`,
          subtitle: b.note || 'দৈনিক বাজার',
          amount: displayMoney(b.totalAmount),
          tone: 'text-amber-600 bg-amber-50',
        };
      }),
      ...otherExpenses.map((e) => ({
        id: e.id,
        date: e.date,
        title: e.category,
        subtitle: e.description || 'অন্যান্য খরচ',
        amount: displayMoney(e.amount),
        tone: 'text-rose-600 bg-rose-50',
      })),
    ];

    return items.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  }, [deposits, bazarRecords, otherExpenses, members]);

  return (
    <div>
      <PageHeader
        title="ড্যাশবোর্ড"
        description={`${settings.messName} • ${formatBengaliMonth(
          settings.currentMonth
        )} • আজ: ${formatBengaliDate(todayDate)}`}
        action={
          isLoggedIn ? (
            <div className="flex items-center gap-2">
              <Link
                href="/meals"
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 transition-colors"
              >
                আজকের মিল দিন
              </Link>
              <Link
                href="/bazar"
                className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors"
              >
                বাজার যোগ করুন
              </Link>
            </div>
          ) : (
            <Link
              href="/food"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 transition-colors"
            >
              আজকের খাবার দেখুন
            </Link>
          )
        }
      />

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard
          title="মোট সদস্য"
          value={summary.totalMembers}
          subtitle="সক্রিয় সদস্য"
          icon={Users}
          tone="blue"
        />
        <StatCard
          title="আজকের মোট মিল"
          value={summary.todayTotalMeals}
          subtitle={`মাসের মোট মিল: ${summary.totalMeals}`}
          icon={UtensilsCrossed}
          tone="emerald"
        />
        <StatCard
          title="এই মাসের মোট জমা"
          value={displayMoney(summary.totalDeposits)}
          subtitle="সকল সদস্যের জমা"
          icon={Wallet}
          tone="emerald"
        />
        <StatCard
          title="বর্তমান মিল রেট"
          value={displayMoney(summary.mealRate)}
          subtitle="বাজার খরচ ÷ মোট মিল"
          icon={Calculator}
          tone="amber"
        />
      </div>

      {/* Secondary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard
          title="মোট বাজার খরচ"
          value={displayMoney(summary.totalBazarExpense)}
          subtitle="শুধুমাত্র মিল সম্পর্কিত"
          icon={ShoppingBasket}
          tone="amber"
        />
        <StatCard
          title="অন্যান্য খরচ"
          value={displayMoney(summary.totalOtherExpense)}
          subtitle={`জনপ্রতি: ${displayMoney(summary.otherExpensePerMember)}`}
          icon={Receipt}
          tone="slate"
        />
        <StatCard
          title="মোট অগ্রিম (Advance)"
          value={displayMoney(summary.totalAdvance)}
          subtitle="সদস্যদের পাওনা"
          icon={ArrowUpRight}
          tone="emerald"
        />
        <StatCard
          title="মোট বকেয়া (Due)"
          value={displayMoney(summary.totalDue)}
          subtitle="সদস্যদের কাছ থেকে আদায়যোগ্য"
          icon={ArrowDownRight}
          tone="rose"
        />
      </div>

      {/* Admin-only: Manager Cash in Hand */}
      {isLoggedIn && (
        <div className="mb-6 bg-white rounded-2xl border-2 border-emerald-200 p-5 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[11px] font-semibold mb-1.5">
                শুধুমাত্র অ্যাডমিনের জন্য
              </span>
              <h2 className="text-base font-bold text-slate-900">
                ম্যানেজারের হাতে বর্তমান টাকা (Cash in Hand)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                মোট জমা ({formatBDT(summary.totalDeposits)}) − পরিশোধিত খরচ (
                {formatBDT(summary.paidBazarExpense + summary.totalOtherExpense)})
              </p>
            </div>
            <div className="flex items-center gap-6">
              <div className="text-left sm:text-right">
                <p className="text-xs text-rose-600 font-medium">বাজার বাকি (Due)</p>
                <p className="text-lg font-bold text-rose-600">
                  {formatBDT(summary.dueBazarExpense)}
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-xs text-slate-500">বর্তমান অবশিষ্ট (Cash)</p>
                <p
                  className={`text-2xl font-bold ${
                    summary.totalDeposits -
                      (summary.paidBazarExpense + summary.totalOtherExpense) >=
                    0
                      ? 'text-emerald-600'
                      : 'text-rose-600'
                  }`}
                >
                  {formatBDT(
                    summary.totalDeposits -
                      (summary.paidBazarExpense + summary.totalOtherExpense)
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Charts & Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Simple Daily Meal Bar Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                সাম্প্রতিক দৈনিক মিলের চিত্র
              </h2>
              <p className="text-xs text-slate-500">
                শেষ ৫ দিনের মোট মিল সংখ্যা
              </p>
            </div>
            <Link
              href="/reports"
              className="text-xs font-medium text-emerald-600 hover:text-emerald-700"
            >
              বিস্তারিত রিপোর্ট →
            </Link>
          </div>

          <div className="space-y-3.5 mt-4">
            {dailyMealChart.map((item) => (
              <div key={item.date} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700">
                    {item.label}
                  </span>
                  <span className="font-semibold text-slate-900">
                    {item.count} মিল
                  </span>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                    style={{ width: `${item.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Member Balance Quick Overview */}
          <div className="mt-6 pt-5 border-t border-slate-100">
            <h3 className="text-sm font-bold text-slate-800 mb-3">
              সদস্যদের বর্তমান ব্যালেন্স
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {memberSummaries.map((item) => (
                <Link
                  key={item.member.id}
                  href={`/members/${item.member.id}`}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors border border-slate-100"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-semibold text-slate-800 truncate">
                        {item.member.name}
                      </p>
                      {item.member.roomNumber && (
                        <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 text-[10px] font-semibold shrink-0">
                          রুম: {item.member.roomNumber}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">
                      মিল: {item.totalMeals} • জমা: {displayMoney(item.totalDeposits)}
                    </p>
                  </div>
                  <span
                    className={`text-sm font-bold shrink-0 ${
                      item.balance >= 0 ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {displayMoney(item.balance)}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Activities */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-4 h-4 text-emerald-600" />
            <h2 className="text-base font-bold text-slate-900">
              সাম্প্রতিক কার্যক্রম
            </h2>
          </div>

          <div className="space-y-3">
            {recentActivities.map((act) => (
              <div
                key={act.id}
                className="flex items-start justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-800 truncate">
                    {act.title}
                  </p>
                  <p className="text-xs text-slate-500 truncate">
                    {act.subtitle} • {formatBengaliDate(act.date)}
                  </p>
                </div>
                <span
                  className={`text-xs font-bold px-2.5 py-1 rounded-lg shrink-0 ${act.tone}`}
                >
                  {act.amount}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
