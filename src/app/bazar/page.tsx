'use client';

import React, { useState } from 'react';
import {
  ImagePlus,
  Pencil,
  Trash2,
  X,
  Eye,
  ShoppingBasket,
  CheckCircle2,
} from 'lucide-react';
import { useMess } from '@/context/MessContext';
import { formatBDT, formatBengaliDate, toEnglishDigits } from '@/lib/accounting';
import { PageHeader } from '@/components/PageHeader';
import { BazarRecord } from '@/types/mess';

export default function BazarPage() {
  const {
    bazarRecords,
    members,
    summary,
    todayDate,
    isLoggedIn,
    displayMoney,
    addBazarRecord,
    updateBazarRecord,
    deleteBazarRecord,
    uploadBazarImage,
  } = useMess();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [date, setDate] = useState(todayDate);
  const [buyerName, setBuyerName] = useState(members[0]?.name ?? '');
  const [totalAmount, setTotalAmount] = useState('');
  const [note, setNote] = useState('');
  const [isPaid, setIsPaid] = useState(true);
  const [images, setImages] = useState<string[]>([]);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const sortedRecords = [...bazarRecords].sort((a, b) =>
    b.date.localeCompare(a.date)
  );

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    for (const file of Array.from(files)) {
      const publicUrl = await uploadBazarImage(file);
      setImages((prev) => [...prev, publicUrl]);
    }
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const resetForm = () => {
    setEditingId(null);
    setDate(todayDate);
    setBuyerName(members[0]?.name ?? '');
    setTotalAmount('');
    setNote('');
    setIsPaid(true);
    setImages([]);
  };

  const handleEdit = (record: BazarRecord) => {
    setEditingId(record.id);
    setDate(record.date);
    setBuyerName(record.buyerName);
    setTotalAmount(String(record.totalAmount));
    setNote(record.note ?? '');
    setIsPaid(record.isPaid ?? true);
    setImages(record.images);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = Number(totalAmount);
    if (!date || !buyerName.trim() || !amountNum || amountNum <= 0) return;

    const payload = {
      date,
      buyerName: buyerName.trim(),
      totalAmount: amountNum,
      note: note.trim(),
      isPaid,
      images,
    };

    if (editingId) {
      updateBazarRecord(editingId, payload);
    } else {
      addBazarRecord(payload);
    }
    resetForm();
  };

  return (
    <div>
      <PageHeader
        title="দৈনিক বাজার"
        description={`মোট বাজার খরচ (মিল সম্পর্কিত): ${displayMoney(
          summary.totalBazarExpense
        )}`}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bazar Entry Form */}
        {isLoggedIn && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs h-fit">
          <h2 className="text-base font-bold text-slate-900 mb-4">
            {editingId ? 'বাজারের তথ্য সম্পাদনা' : 'নতুন বাজার যোগ করুন'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                বাজারের তারিখ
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
                যিনি বাজার করেছেন
              </label>
              <select
                required
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="">সদস্য নির্বাচন করুন</option>
                {members.map((m) => (
                  <option key={m.id} value={m.name}>
                    {m.name}
                    {m.roomNumber ? ` (রুম: ${m.roomNumber})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                মোট বাজার খরচ (৳)
              </label>
              <input
                type="text"
                inputMode="decimal"
                required
                value={totalAmount}
                onChange={(e) =>
                  setTotalAmount(toEnglishDigits(e.target.value))
                }
                placeholder="যেমন: 1550"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                বাজারের বিবরণ (ঐচ্ছিক)
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="যেমন: মাছ, সবজি ও চাল"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                পেমেন্ট অবস্থা
              </label>
              <select
                value={isPaid ? 'paid' : 'due'}
                onChange={(e) => setIsPaid(e.target.value === 'paid')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="paid">পরিশোধিত (Paid)</option>
                <option value="due">বাকি (Due)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                বাজারের লিস্টের ছবি (একাধিক ছবি দেওয়া যাবে)
              </label>
              <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 border-dashed border-slate-300 text-sm font-medium text-slate-600 hover:border-emerald-500 hover:text-emerald-600 cursor-pointer transition-colors">
                <ImagePlus className="w-4 h-4" />
                <span>ছবি আপলোড করুন</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>

              {images.length > 0 && (
                <div className="grid grid-cols-3 gap-2 mt-3">
                  {images.map((img, idx) => (
                    <div
                      key={idx}
                      className="relative group rounded-lg overflow-hidden border border-slate-200 aspect-square bg-slate-100"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={img}
                        alt={`বাজারের ছবি ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="absolute top-1 right-1 p-1 rounded-full bg-rose-600 text-white opacity-90 hover:opacity-100"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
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
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 transition-colors"
              >
                <ShoppingBasket className="w-4 h-4" />
                <span>{editingId ? 'আপডেট করুন' : 'সংরক্ষণ করুন'}</span>
              </button>
            </div>
          </form>
        </div>
        )}

        {/* Bazar Records List */}
        <div className={`${isLoggedIn ? 'lg:col-span-2' : 'lg:col-span-3'} space-y-4`}>
          {sortedRecords.map((record) => {
            const buyerRoom = members.find(
              (m) => m.name === record.buyerName
            )?.roomNumber;
            return (
              <div
                key={record.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        {formatBengaliDate(record.date)}
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-medium">
                        বাজারকারী: {record.buyerName}
                        {buyerRoom ? ` (রুম: ${buyerRoom})` : ''}
                      </span>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-md font-semibold ${
                          record.isPaid !== false
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {record.isPaid !== false ? 'পরিশোধিত' : 'বাকি'}
                      </span>
                    </div>
                  {record.note && (
                    <p className="text-sm text-slate-600 mt-1">{record.note}</p>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-lg font-bold text-emerald-600">
                    {displayMoney(record.totalAmount)}
                  </span>
                  {isLoggedIn && (
                    <div className="flex items-center gap-1">
                      {record.isPaid === false && (
                        <button
                          onClick={() =>
                            updateBazarRecord(record.id, {
                              date: record.date,
                              buyerName: record.buyerName,
                              totalAmount: record.totalAmount,
                              note: record.note ?? '',
                              isPaid: true,
                              images: record.images,
                            })
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold hover:bg-emerald-100"
                          title="পরিশোধিত হিসেবে চিহ্নিত করুন"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>পরিশোধ করুন</span>
                        </button>
                      )}
                      <button
                        onClick={() => handleEdit(record)}
                        className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-blue-600"
                        title="সম্পাদনা করুন"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteBazarRecord(record.id)}
                        className="p-2 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                        title="মুছে ফেলুন"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {record.images.length > 0 && (
                <div className="mt-4 pt-3 border-t border-slate-100">
                  <p className="text-xs font-medium text-slate-500 mb-2">
                    সংযুক্ত রসিদ / ছবি ({record.images.length}টি)
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    {record.images.map((img, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setPreviewImage(img)}
                        className="relative group w-20 h-20 rounded-xl overflow-hidden border border-slate-200 bg-slate-50"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={img}
                          alt={`রসিদ ${i + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                          <Eye className="w-4 h-4" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            );
          })}

          {sortedRecords.length === 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500 text-sm">
              এখনো কোনো বাজারের হিসাব যোগ করা হয়নি।
            </div>
          )}
        </div>
      </div>

      {/* Image Preview Modal */}
      {previewImage && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="relative max-w-2xl w-full bg-white rounded-2xl p-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setPreviewImage(null)}
              className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-white text-slate-700 shadow-md flex items-center justify-center hover:bg-slate-100"
              aria-label="বন্ধ করুন"
            >
              <X className="w-4 h-4" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewImage}
              alt="বাজারের ছবির প্রিভিউ"
              className="w-full max-h-[80vh] object-contain rounded-xl"
            />
          </div>
        </div>
      )}
    </div>
  );
}
