'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Phone, Wallet, UtensilsCrossed } from 'lucide-react';
import { useMess } from '@/context/MessContext';
import {
  formatBDT,
  formatBengaliDate,
  getEntryTotalMeals,
} from '@/lib/accounting';
import { PageHeader } from '@/components/PageHeader';
import { StatCard } from '@/components/StatCard';

export default function MemberDetailPage() {
  const params = useParams<{ id: string }>();
  const { memberSummaries, deposits, meals, isLoggedIn, displayMoney } =
    useMess();

  const account = memberSummaries.find((s) => s.member.id === params.id);

  if (!account) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
        <p className="text-slate-600 mb-4">সদস্যের তথ্য পাওয়া যায়নি।</p>
        <Link
          href="/members"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>সদস্য তালিকায় ফিরে যান</span>
        </Link>
      </div>
    );
  }

  const memberDeposits = deposits
    .filter((d) => d.memberId === account.member.id)
    .sort((a, b) => b.date.localeCompare(a.date));

  const memberMeals = meals
    .filter((m) => m.memberId === account.member.id)
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div>
      <div className="mb-4">
        <Link
          href="/members"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-emerald-600"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>সকল সদস্য</span>
        </Link>
      </div>

      <PageHeader
        title={account.member.name}
        description={`ফোন: ${account.member.phone}${
          account.member.roomNumber
            ? ` • রুম: ${account.member.roomNumber}`
            : ''
        } • যোগদান: ${formatBengaliDate(account.member.joinedAt)}${
          account.member.note ? ` • নোট: ${account.member.note}` : ''
        }`}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          title="মোট মিল"
          value={account.totalMeals}
          subtitle={`মিল খরচ: ${displayMoney(account.mealCost)}`}
          icon={UtensilsCrossed}
          tone="emerald"
        />
        <StatCard
          title="মোট জমা"
          value={displayMoney(account.totalDeposits)}
          subtitle={`প্রারম্ভিক জের: ${displayMoney(account.member.openingBalance)}`}
          icon={Wallet}
          tone="blue"
        />
        <StatCard
          title="অন্যান্য খরচ"
          value={displayMoney(account.allocatedOtherExpense)}
          subtitle="গ্যাস, বিদ্যুৎ ও অন্যান্য"
          icon={Phone}
          tone="slate"
        />
        <StatCard
          title="বর্তমান ব্যালেন্স"
          value={displayMoney(account.balance)}
          subtitle={
            isLoggedIn
              ? account.balance >= 0
                ? 'অগ্রিম (Advance)'
                : 'বকেয়া (Due)'
              : 'লুকানো'
          }
          icon={Wallet}
          tone={account.balance >= 0 ? 'emerald' : 'rose'}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Deposit History */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <h2 className="text-base font-bold text-slate-900 mb-4">
            জমার ইতিহাস
          </h2>
          <div className="space-y-2.5">
            {memberDeposits.map((d) => (
              <div
                key={d.id}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {formatBengaliDate(d.date)}
                  </p>
                  <p className="text-xs text-slate-500">{d.note || 'জমা'}</p>
                </div>
                <span className="text-sm font-bold text-emerald-600">
                  +{displayMoney(d.amount)}
                </span>
              </div>
            ))}
            {memberDeposits.length === 0 && (
              <p className="text-sm text-slate-500 py-4 text-center">
                এখনো কোনো জমা নেই।
              </p>
            )}
          </div>
        </div>

        {/* Meal History */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <h2 className="text-base font-bold text-slate-900 mb-4">
            মিলের ইতিহাস
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-2">তারিখ</th>
                  <th className="py-2 text-center">সকাল</th>
                  <th className="py-2 text-center">দুপুর</th>
                  <th className="py-2 text-center">রাত</th>
                  <th className="py-2 text-right">মোট</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {memberMeals.map((m) => (
                  <tr key={m.id}>
                    <td className="py-2.5 font-medium text-slate-800">
                      {formatBengaliDate(m.date)}
                    </td>
                    <td className="py-2.5 text-center">{m.breakfast}</td>
                    <td className="py-2.5 text-center">{m.lunch}</td>
                    <td className="py-2.5 text-center">{m.dinner}</td>
                    <td className="py-2.5 text-right font-bold text-emerald-600">
                      {getEntryTotalMeals(m)}
                    </td>
                  </tr>
                ))}
                {memberMeals.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-4 text-center text-slate-500 text-sm"
                    >
                      এখনো কোনো মিলের তথ্য নেই।
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
