'use client';

import React, { useState } from 'react';
import { PlusCircle, Trash2, Pencil } from 'lucide-react';
import { useMess } from '@/context/MessContext';
import { formatBDT, formatBengaliDate, toEnglishDigits } from '@/lib/accounting';
import { PageHeader } from '@/components/PageHeader';
import { Deposit } from '@/types/mess';

export default function DepositsPage() {
  const {
    members,
    deposits,
    summary,
    todayDate,
    isLoggedIn,
    displayMoney,
    addDeposit,
    updateDeposit,
    deleteDeposit,
  } = useMess();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [memberId, setMemberId] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(todayDate);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const selectedMemberId = memberId || members[0]?.id || '';

  const memberMap = new Map(members.map((m) => [m.id, m]));

  const sortedDeposits = [...deposits].sort((a, b) =>
    b.date.localeCompare(a.date)
  );

  const resetForm = () => {
    setEditingId(null);
    setMemberId('');
    setAmount('');
    setDate(todayDate);
    setNote('');
  };

  const handleEdit = (d: Deposit) => {
    setEditingId(d.id);
    setMemberId(d.memberId);
    setAmount(String(d.amount));
    setDate(d.date);
    setNote(d.note);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = Number(amount);
    if (!selectedMemberId || !numAmount || numAmount <= 0) return;

    setSubmitting(true);
    try {
      const payload = {
        memberId: selectedMemberId,
        amount: numAmount,
        date,
        note: note.trim(),
      };
      if (editingId) {
        await updateDeposit(editingId, payload);
      } else {
        await addDeposit(payload);
      }
      resetForm();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="জমা টাকা"
        description={`মোট জমা: ${displayMoney(summary.totalDeposits)}`}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Add Deposit Form */}
        {isLoggedIn && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs h-fit">
          <h2 className="text-base font-bold text-slate-900 mb-4">
            {editingId ? 'জমার তথ্য সম্পাদনা' : 'নতুন জমা যোগ করুন'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                সদস্য নির্বাচন করুন
              </label>
              <select
                value={selectedMemberId}
                onChange={(e) => setMemberId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                    {m.roomNumber ? ` (রুম: ${m.roomNumber})` : ''}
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
                placeholder="যেমন: 3000"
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
                নোট (ঐচ্ছিক)
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="যেমন: বিকাশে জমা / নগদ"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="flex gap-2">
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  বাতিল
                </button>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 disabled:opacity-60 transition-colors"
              >
                <PlusCircle className="w-4 h-4" />
                <span>
                  {submitting
                    ? 'সংরক্ষণ হচ্ছে...'
                    : editingId
                      ? 'আপডেট করুন'
                      : 'জমা সংরক্ষণ করুন'}
                </span>
              </button>
            </div>
          </form>
        </div>
        )}

        {/* Deposit History */}
        <div className={`${isLoggedIn ? 'lg:col-span-2' : 'lg:col-span-3'} bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden`}>
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="text-base font-bold text-slate-900">জমার তালিকা</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">তারিখ</th>
                  <th className="py-3 px-4">সদস্য</th>
                  <th className="py-3 px-4">নোট</th>
                  <th className="py-3 px-4 text-right">পরিমাণ</th>
                  {isLoggedIn && <th className="py-3 px-4 text-center">মুছুন</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {sortedDeposits.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 text-slate-600">
                      {formatBengaliDate(d.date)}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-900">
                      <div className="flex items-center gap-2">
                        <span>
                          {memberMap.get(d.memberId)?.name ?? 'অজানা সদস্য'}
                        </span>
                        {memberMap.get(d.memberId)?.roomNumber && (
                          <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[11px] font-semibold">
                            রুম: {memberMap.get(d.memberId)?.roomNumber}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {d.note || '—'}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-emerald-600">
                      {displayMoney(d.amount)}
                    </td>
                    {isLoggedIn && (
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleEdit(d)}
                            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-blue-600"
                            title="সম্পাদনা করুন"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => deleteDeposit(d.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            title="মুছে ফেলুন"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
                {sortedDeposits.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-8 text-center text-slate-500 text-sm"
                    >
                      কোনো জমার রেকর্ড নেই।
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
