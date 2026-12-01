'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  UserPlus,
  Phone,
  Pencil,
  Trash2,
  Eye,
  X,
  Search,
  Wallet,
} from 'lucide-react';
import { useMess } from '@/context/MessContext';
import { formatBDT, formatBengaliDate, toEnglishDigits } from '@/lib/accounting';
import { PageHeader } from '@/components/PageHeader';
import { Member } from '@/types/mess';

const MAX_MEMBERS = 50;

export default function MembersPage() {
  const {
    memberSummaries,
    todayDate,
    isLoggedIn,
    displayMoney,
    addMember,
    updateMember,
    deleteMember,
    addDeposit,
  } = useMess();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'active' | 'inactive'
  >('all');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [roomNumber, setRoomNumber] = useState('');
  const [note, setNote] = useState('');
  const [openingBalance, setOpeningBalance] = useState('0');
  const [joinedAt, setJoinedAt] = useState(todayDate);
  const [isActive, setIsActive] = useState(true);

  // Quick deposit modal state
  const [depositMember, setDepositMember] = useState<Member | null>(null);
  const [depositAmount, setDepositAmount] = useState('');
  const [depositDate, setDepositDate] = useState(todayDate);
  const [depositNote, setDepositNote] = useState('');

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return memberSummaries.filter((item) => {
      const matchesSearch =
        !q ||
        item.member.name.toLowerCase().includes(q) ||
        item.member.phone.toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && item.member.isActive) ||
        (statusFilter === 'inactive' && !item.member.isActive);
      return matchesSearch && matchesStatus;
    });
  }, [memberSummaries, searchQuery, statusFilter]);

  const openAddModal = () => {
    setEditingMember(null);
    setName('');
    setPhone('');
    setRoomNumber('');
    setNote('');
    setOpeningBalance('0');
    setJoinedAt(todayDate);
    setIsActive(true);
    setIsModalOpen(true);
  };

  const openEditModal = (member: Member) => {
    setEditingMember(member);
    setName(member.name);
    setPhone(member.phone);
    setRoomNumber(member.roomNumber ?? '');
    setNote(member.note ?? '');
    setOpeningBalance(String(member.openingBalance));
    setJoinedAt(member.joinedAt);
    setIsActive(member.isActive);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;

    const balanceNum = Number(openingBalance) || 0;
    if (editingMember) {
      updateMember(editingMember.id, {
        name: name.trim(),
        phone: phone.trim(),
        roomNumber: roomNumber.trim(),
        note: note.trim(),
        openingBalance: balanceNum,
        joinedAt,
        isActive,
      });
    } else {
      addMember({
        name: name.trim(),
        phone: phone.trim(),
        roomNumber: roomNumber.trim(),
        note: note.trim(),
        openingBalance: balanceNum,
        joinedAt,
        isActive,
      });
    }
    setIsModalOpen(false);
  };

  const openDepositModal = (member: Member) => {
    setDepositMember(member);
    setDepositAmount('');
    setDepositDate(todayDate);
    setDepositNote('');
  };

  const handleDepositSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(depositAmount);
    if (!depositMember || !num || num <= 0) return;

    await addDeposit({
      memberId: depositMember.id,
      amount: num,
      date: depositDate,
      note: depositNote.trim(),
    });
    setDepositMember(null);
  };

  return (
    <div>
      <PageHeader
        title="সদস্যবৃন্দ"
        description={`মোট সদস্য: ${memberSummaries.length} / ${MAX_MEMBERS} জন (সর্বোচ্চ ৫০ জন সদস্যের জন্য প্রস্তুত)`}
        action={
          isLoggedIn ? (
            <button
              onClick={openAddModal}
              disabled={memberSummaries.length >= MAX_MEMBERS}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 disabled:opacity-50 transition-colors"
            >
              <UserPlus className="w-4 h-4" />
              <span>নতুন সদস্য যোগ করুন</span>
            </button>
          ) : undefined
        }
      />

      {/* Search & Status Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="নাম বা ফোন নম্বর দিয়ে খুঁজুন..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl p-1">
          {(
            [
              { key: 'all', label: 'সকল' },
              { key: 'active', label: 'সক্রিয়' },
              { key: 'inactive', label: 'নিষ্ক্রিয়' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                statusFilter === tab.key
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3.5 px-4">নাম ও ফোন</th>
                <th className="py-3.5 px-4">যোগদান ও অবস্থা</th>
                <th className="py-3.5 px-4 text-right">মোট মিল</th>
                <th className="py-3.5 px-4 text-right">মোট জমা</th>
                <th className="py-3.5 px-4 text-right">মিল খরচ</th>
                <th className="py-3.5 px-4 text-right">অন্যান্য খরচ</th>
                <th className="py-3.5 px-4 text-right">বর্তমান ব্যালেন্স</th>
                <th className="py-3.5 px-4 text-center">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredMembers.map((item) => (
                <tr
                  key={item.member.id}
                  className="hover:bg-slate-50/80 transition-colors"
                >
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openDepositModal(item.member)}
                        className="p-2 rounded-lg text-emerald-600 hover:bg-emerald-50"
                        title="টাকা জমা নিন"
                      >
                        <Wallet className="w-4 h-4" />
                      </button>
                      <Link
                        href={`/members/${item.member.id}`}
                        className="font-semibold text-slate-900 hover:text-emerald-600"
                      >
                        {item.member.name}
                      </Link>
                      {item.member.roomNumber && (
                        <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[11px] font-semibold">
                          রুম: {item.member.roomNumber}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                      <Phone className="w-3 h-3" />
                      <span>{item.member.phone}</span>
                    </div>
                    {item.member.note && (
                      <p className="text-xs text-slate-400 mt-0.5 truncate max-w-[220px]">
                        নোট: {item.member.note}
                      </p>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex px-2 py-0.5 rounded-md text-xs font-semibold ${
                        item.member.isActive
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {item.member.isActive ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                    </span>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {formatBengaliDate(item.member.joinedAt)}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 text-right font-medium text-slate-700">
                    {item.totalMeals}
                  </td>
                  <td className="py-3.5 px-4 text-right font-medium text-emerald-600">
                    {displayMoney(item.totalDeposits)}
                  </td>
                  <td className="py-3.5 px-4 text-right text-slate-700">
                    {displayMoney(item.mealCost)}
                  </td>
                  <td className="py-3.5 px-4 text-right text-slate-700">
                    {displayMoney(item.allocatedOtherExpense)}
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
                  <td className="py-3.5 px-4">
                    <div className="flex items-center justify-center gap-1.5">
                      {isLoggedIn && (
                        <button
                          onClick={() => openDepositModal(item.member)}
                          className="p-2 rounded-lg text-emerald-600 hover:bg-emerald-50"
                          title="টাকা জমা নিন"
                        >
                          <Wallet className="w-4 h-4" />
                        </button>
                      )}
                      <Link
                        href={`/members/${item.member.id}`}
                        className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-emerald-600"
                        title="বিস্তারিত দেখুন"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                      {isLoggedIn && (
                        <>
                          <button
                            onClick={() => openEditModal(item.member)}
                            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-blue-600"
                            title="সম্পাদনা করুন"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => deleteMember(item.member.id)}
                            className="p-2 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                            title="মুছে ফেলুন"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filteredMembers.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="py-8 text-center text-slate-500 text-sm"
                  >
                    কোনো সদস্য পাওয়া যায়নি।
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Member Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-md p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900">
                {editingMember ? 'সদস্যের তথ্য সম্পাদনা' : 'নতুন সদস্য যোগ করুন'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  সদস্যের নাম
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="যেমন: মোঃ রফিকুল ইসলাম"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    ফোন নম্বর
                  </label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="017XX-XXXXXX"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    রুম নম্বর
                  </label>
                  <input
                    type="text"
                    value={roomNumber}
                    onChange={(e) => setRoomNumber(e.target.value)}
                    placeholder="যেমন: ১০২ / A-2"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  ছোট নোট (ঐচ্ছিক)
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="যেমন: মাসের ৫ তারিখে টাকা দেবেন"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    যোগদানের তারিখ
                  </label>
                  <input
                    type="date"
                    required
                    value={joinedAt}
                    onChange={(e) => setJoinedAt(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    অবস্থা
                  </label>
                  <select
                    value={isActive ? 'active' : 'inactive'}
                    onChange={(e) => setIsActive(e.target.value === 'active')}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="active">সক্রিয়</option>
                    <option value="inactive">নিষ্ক্রিয়</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  প্রারম্ভিক জের (৳)
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={openingBalance}
                  onChange={(e) =>
                    setOpeningBalance(toEnglishDigits(e.target.value))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <p className="text-xs text-slate-400 mt-1">
                  আগের মাসের অগ্রিম থাকলে পজিটিভ এবং বকেয়া থাকলে নেগেটিভ (-) দিন।
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700"
                >
                  {editingMember ? 'আপডেট করুন' : 'সংরক্ষণ করুন'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Quick Deposit Modal */}
      {depositMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-md p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  টাকা জমা নিন
                </h2>
                <p className="text-xs text-slate-500">
                  {depositMember.name}
                  {depositMember.roomNumber
                    ? ` • রুম: ${depositMember.roomNumber}`
                    : ''}
                </p>
              </div>
              <button
                onClick={() => setDepositMember(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleDepositSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  টাকার পরিমাণ (৳)
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  required
                  value={depositAmount}
                  onChange={(e) =>
                    setDepositAmount(toEnglishDigits(e.target.value))
                  }
                  placeholder="যেমন: 2000"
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
                  value={depositDate}
                  onChange={(e) => setDepositDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  নোট (ঐচ্ছিক)
                </label>
                <input
                  type="text"
                  value={depositNote}
                  onChange={(e) => setDepositNote(e.target.value)}
                  placeholder="যেমন: নগদ / বিকাশ"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDepositMember(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700"
                >
                  জমা সংরক্ষণ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
