'use client';

import React from 'react';
import { Download, Printer } from 'lucide-react';
import { useMess } from '@/context/MessContext';
import { formatBDT, formatBengaliMonth } from '@/lib/accounting';
import { PageHeader } from '@/components/PageHeader';

export default function ReportsPage() {
  const { summary, memberSummaries, settings, isLoggedIn, displayMoney } =
    useMess();

  const handleExportCSV = () => {
    const headers = [
      'সদস্যের নাম',
      'ফোন',
      'প্রারম্ভিক জের',
      'মোট মিল',
      'মিল খরচ',
      'অন্যান্য খরচ',
      'মোট জমা',
      'বর্তমান ব্যালেন্স',
    ];
    const rows = memberSummaries.map((s) => [
      s.member.name,
      s.member.phone,
      s.member.openingBalance,
      s.totalMeals,
      s.mealCost.toFixed(2),
      s.allocatedOtherExpense.toFixed(2),
      s.totalDeposits,
      s.balance.toFixed(2),
    ]);

    const csvContent =
      '\uFEFF' +
      [headers, ...rows]
        .map((row) => row.map((cell) => `"${cell}"`).join(','))
        .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mess-report-${settings.currentMonth}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handlePrintPDF = () => {
    window.print();
  };

  return (
    <div>
      <PageHeader
        title="মাসিক রিপোর্ট"
        description={`${settings.messName} • ${formatBengaliMonth(
          settings.currentMonth
        )}`}
        action={
          isLoggedIn ? (
            <div className="flex items-center gap-2 print:hidden">
              <button
                onClick={handleExportCSV}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50"
              >
                <Download className="w-4 h-4" />
                <span>CSV ডাউনলোড</span>
              </button>
              <button
                onClick={handlePrintPDF}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700"
              >
                <Printer className="w-4 h-4" />
                <span>PDF / প্রিন্ট</span>
              </button>
            </div>
          ) : undefined
        }
      />

      {/* Monthly Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <p className="text-xs text-slate-500">মোট মিল</p>
          <p className="text-xl font-bold text-slate-900 mt-1">
            {summary.totalMeals}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <p className="text-xs text-slate-500">মিল রেট</p>
          <p className="text-xl font-bold text-emerald-600 mt-1">
            {displayMoney(summary.mealRate)}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <p className="text-xs text-slate-500">মোট বাজার খরচ</p>
          <p className="text-xl font-bold text-slate-900 mt-1">
            {displayMoney(summary.totalBazarExpense)}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <p className="text-xs text-slate-500">অন্যান্য খরচ</p>
          <p className="text-xl font-bold text-slate-900 mt-1">
            {displayMoney(summary.totalOtherExpense)}
          </p>
        </div>
      </div>

      {/* Member-wise Full Accounting Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden mb-6">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">
            সদস্যভিত্তিক চূড়ান্ত হিসাব
          </h2>
          <span className="text-xs text-slate-500">
            মোট অগ্রিম: {displayMoney(summary.totalAdvance)} • মোট বকেয়া:{' '}
            {displayMoney(summary.totalDue)}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3.5 px-4">সদস্য</th>
                <th className="py-3.5 px-4 text-right">প্রারম্ভিক জের</th>
                <th className="py-3.5 px-4 text-right">মোট মিল</th>
                <th className="py-3.5 px-4 text-right">মিল খরচ</th>
                <th className="py-3.5 px-4 text-right">অন্যান্য খরচ</th>
                <th className="py-3.5 px-4 text-right">মোট জমা</th>
                <th className="py-3.5 px-4 text-right">ব্যালেন্স</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {memberSummaries.map((item) => (
                <tr key={item.member.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-4 font-semibold text-slate-900">
                    <div className="flex items-center gap-2">
                      <span>{item.member.name}</span>
                      {item.member.roomNumber && (
                        <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[11px] font-semibold">
                          রুম: {item.member.roomNumber}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-right text-slate-600">
                    {displayMoney(item.member.openingBalance)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-medium">
                    {item.totalMeals}
                  </td>
                  <td className="py-3.5 px-4 text-right text-slate-700">
                    {displayMoney(item.mealCost)}
                  </td>
                  <td className="py-3.5 px-4 text-right text-slate-700">
                    {displayMoney(item.allocatedOtherExpense)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-medium text-emerald-600">
                    {displayMoney(item.totalDeposits)}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <span
                      className={`inline-flex px-2.5 py-1 rounded-lg text-xs font-bold ${
                        item.balance >= 0
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {displayMoney(item.balance)}{' '}
                      {isLoggedIn
                        ? item.balance >= 0
                          ? '(অগ্রিম)'
                          : '(বকেয়া)'
                        : ''}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
