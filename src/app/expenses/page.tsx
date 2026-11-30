'use client';

import React, { useState } from 'react';
import { PlusCircle, Trash2 } from 'lucide-react';
import { useMess } from '@/context/MessContext';
import { formatBDT, formatBengaliDate, toEnglishDigits } from '@/lib/accounting';
import { PageHeader } from '@/components/PageHeader';
import { OtherExpenseCategory } from '@/types/mess';

const CATEGORIES: OtherExpenseCategory[] = [
  'গ্যাস বিল',
  'বিদ্যুৎ বিল',
  'ওয়াইফাই বিল',
  'পরিচ্ছন্নতা',
  'অন্যান্য',
];

export default function ExpensesPage() {
  const {
    otherExpenses,
    summary,
    todayDate,
    isLoggedIn,
    addOtherExpense,
    deleteOtherExpense,
  } = useMess();

  const [category, setCategory] = useState<OtherExpenseCategory>('গ্যাস বিল');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(todayDate);
  const [description, setDescription] = useState('');

  const sortedExpenses = [...otherExpenses].sort((a, b) =>
    b.date.localeCompare(a.date)
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = Number(amount);
    if (!numAmount || numAmount <= 0) return;

    addOtherExpense({
      category,
      amount: numAmount,
      date,
      description: description.trim(),
    });
    setAmount('');
    setDescription('');
  };

  return (
    <div>
      <PageHeader
        title="অন্যান্য খরচ"
        description={`মোট অন্যান্য খরচ: ${formatBDT(
          summary.totalOtherExpense
        )} • জনপ্রতি: ${formatBDT(summary.otherExpensePerMember)}`}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Add Expense Form */}
        {isLoggedIn && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs h-fit">
          <h2 className="text-base font-bold text-slate-900 mb-4">
            নতুন খরচ যোগ করুন
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                খরচের খাত
              </label>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as OtherExpenseCategory)
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                টাকার পরিমাণ (৳)
              </label>
              <input
                type="text"
                inputMode="decimal"
                required
                value={amount}
                onChange={(e) => setAmount(toEnglishDigits(e.target.value))}
                placeholder="যেমন: 1200"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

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
                বিবরণ (ঐচ্ছিক)
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="যেমন: নভেম্বর মাসের বিল"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              <span>খরচ সংরক্ষণ করুন</span>
            </button>
          </form>
        </div>
        )}

        {/* Expense List */}
        <div className={`${isLoggedIn ? 'lg:col-span-2' : 'lg:col-span-3'} bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden`}>
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="text-base font-bold text-slate-900">খরচের তালিকা</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">তারিখ</th>
                  <th className="py-3 px-4">খাত</th>
                  <th className="py-3 px-4">বিবরণ</th>
                  <th className="py-3 px-4 text-right">পরিমাণ</th>
                  {isLoggedIn && <th className="py-3 px-4 text-center">মুছুন</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {sortedExpenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 text-slate-600">
                      {formatBengaliDate(exp.date)}
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold">
                        {exp.category}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {exp.description || '—'}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-rose-600">
                      {formatBDT(exp.amount)}
                    </td>
                    {isLoggedIn && (
                      <td className="py-3 px-4 text-center">
                        <button
                          onClick={() => deleteOtherExpense(exp.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          title="মুছে ফেলুন"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
                {sortedExpenses.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-8 text-center text-slate-500 text-sm"
                    >
                      কোনো অন্যান্য খরচ নেই।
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
