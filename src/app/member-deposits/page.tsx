'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Banknote, ShieldCheck, ChevronDown, ChevronUp } from 'lucide-react';
import { useMess } from '@/context/MessContext';
import { formatBDT, formatBengaliDate, isNonMemberCook } from '@/lib/accounting';
import { PageHeader } from '@/components/PageHeader';

export default function MemberDepositsSummaryPage() {
  const { members, deposits, summary, isLoggedIn } = useMess();
  const [expandedMemberId, setExpandedMemberId] = useState<string | null>(null);

  const rows = useMemo(() => {
    return members
      .filter((m) => !isNonMemberCook(m))
      .map((member) => {
        const memberDeposits = [...deposits]
          .filter((d) => d.memberId === member.id)
          .sort((a, b) => b.date.localeCompare(a.date));
        const total = memberDeposits.reduce((sum, d) => sum + d.amount, 0);
        const latestDate =
          memberDeposits.length > 0 ? memberDeposits[0].date : null;
        return {
          member,
          memberDeposits,
          total,
          count: memberDeposits.length,
          latestDate,
        };
      })
      .sort((a, b) => b.total - a.total);
  }, [members, deposits]);

  if (!isLoggedIn) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
        <p className="text-slate-600 mb-4">
          এই পেজটি শুধুমাত্র অ্যাডমিনের জন্য।
        </p>
        <Link
          href="/login"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-medium"
        >
          ম্যানেজার লগইন করুন
        </Link>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="কে কত মোট টাকা দিয়েছে"
        description={`সকল সদস্যের মোট জমার হিসাব ও বিস্তারিত • সর্বমোট জমা: ${formatBDT(
          summary.totalDeposits
        )}`}
        action={
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">
            <ShieldCheck className="w-4 h-4" />
            <span>শুধুমাত্র অ্যাডমিনের জন্য</span>
          </span>
        }
      />

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Banknote className="w-5 h-5 text-emerald-600" />
            <h2 className="text-base font-bold text-slate-900">
              সদস্যভিত্তিক মোট জমার তালিকা (বিস্তারিত দেখতে ক্লিক করুন)
            </h2>
          </div>
          <span className="text-sm font-bold text-emerald-600">
            সর্বমোট: {formatBDT(summary.totalDeposits)}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3.5 px-4">ক্রম</th>
                <th className="py-3.5 px-4">সদস্যের নাম ও রুম</th>
                <th className="py-3.5 px-4 text-center">কতবার জমা</th>
                <th className="py-3.5 px-4 text-center">সর্বশেষ জমার তারিখ</th>
                <th className="py-3.5 px-4 text-right">মোট জমা (৳)</th>
                <th className="py-3.5 px-4 text-center">বিস্তারিত</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {rows.map((row, idx) => {
                const isExpanded = expandedMemberId === row.member.id;
                return (
                  <React.Fragment key={row.member.id}>
                    <tr
                      onClick={() =>
                        setExpandedMemberId(isExpanded ? null : row.member.id)
                      }
                      className="hover:bg-slate-50/70 cursor-pointer"
                    >
                      <td className="py-3.5 px-4 text-slate-500 font-medium">
                        {idx + 1}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900">
                            {row.member.name}
                          </span>
                          {row.member.roomNumber && (
                            <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[11px] font-semibold">
                              রুম: {row.member.roomNumber}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-center text-slate-700">
                        {row.count} বার
                      </td>
                      <td className="py-3.5 px-4 text-center text-slate-500">
                        {row.latestDate
                          ? formatBengaliDate(row.latestDate)
                          : '—'}
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold text-emerald-600">
                        {formatBDT(row.total)}
                      </td>
                      <td className="py-3.5 px-4 text-center text-slate-500">
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4 inline" />
                        ) : (
                          <ChevronDown className="w-4 h-4 inline" />
                        )}
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr className="bg-slate-50/80">
                        <td colSpan={6} className="px-6 py-4">
                          {row.memberDeposits.length > 0 ? (
                            <div className="space-y-2">
                              <p className="text-xs font-semibold text-slate-600 mb-2">
                                {row.member.name}-এর সকল জমার বিস্তারিত:
                              </p>
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                                {row.memberDeposits.map((d, i) => (
                                  <div
                                    key={d.id}
                                    className="bg-white rounded-xl border border-slate-200 p-3 flex items-center justify-between"
                                  >
                                    <div>
                                      <p className="text-xs font-bold text-slate-800">
                                        {i + 1}. {formatBengaliDate(d.date)}
                                      </p>
                                      <p className="text-xs text-slate-500">
                                        {d.note || 'জমা'}
                                      </p>
                                    </div>
                                    <span className="text-sm font-bold text-emerald-600">
                                      +{formatBDT(d.amount)}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ) : (
                            <p className="text-xs text-slate-500">
                              এখনো কোনো জমা নেই।
                            </p>
                          )}
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
              {rows.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="py-8 text-center text-slate-500 text-sm"
                  >
                    কোনো সদস্য পাওয়া যায়নি।
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
