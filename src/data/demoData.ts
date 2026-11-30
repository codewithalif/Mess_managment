import {
  BazarRecord,
  DailyFoodMenu,
  Deposit,
  MealEntry,
  Member,
  MessSettings,
  OtherExpense,
} from '@/types/mess';

// Sample receipt SVG as data URL so Daily Bazar image preview works out of the box
const createSampleReceiptSvg = (title: string, amount: string, date: string) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="520" viewBox="0 0 400 520">
    <rect width="400" height="520" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>
    <rect x="0" y="0" width="400" height="72" fill="#059669"/>
    <text x="200" y="34" font-family="sans-serif" font-size="20" font-weight="bold" fill="#ffffff" text-anchor="middle">বাজারের রসিদ</text>
    <text x="200" y="56" font-family="sans-serif" font-size="13" fill="#d1fae5" text-anchor="middle">${date}</text>
    <text x="28" y="112" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">${title}</text>
    <line x1="28" y1="130" x2="372" y2="130" stroke="#cbd5e1" stroke-dasharray="4 4"/>
    <text x="28" y="165" font-family="sans-serif" font-size="14" fill="#334155">চাল, ডাল ও তেল</text>
    <text x="372" y="165" font-family="sans-serif" font-size="14" fill="#0f172a" text-anchor="end">৳৮৫০</text>
    <text x="28" y="200" font-family="sans-serif" font-size="14" fill="#334155">মাছ / মাংস</text>
    <text x="372" y="200" font-family="sans-serif" font-size="14" fill="#0f172a" text-anchor="end">৳৬২০</text>
    <text x="28" y="235" font-family="sans-serif" font-size="14" fill="#334155">সবজি ও মশলা</text>
    <text x="372" y="235" font-family="sans-serif" font-size="14" fill="#0f172a" text-anchor="end">৳৩৮০</text>
    <line x1="28" y1="270" x2="372" y2="270" stroke="#0f172a" stroke-width="1.5"/>
    <text x="28" y="305" font-family="sans-serif" font-size="17" font-weight="bold" fill="#059669">সর্বমোট</text>
    <text x="372" y="305" font-family="sans-serif" font-size="17" font-weight="bold" fill="#059669" text-anchor="end">${amount}</text>
    <text x="200" y="470" font-family="sans-serif" font-size="12" fill="#94a3b8" text-anchor="middle">সবুজ বাংলা মেস - ডিজিটাল হিসাব</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

export const DEMO_SETTINGS: MessSettings = {
  messName: 'সবুজ বাংলা মেস',
  managerName: 'মোঃ আলিফ হোসেন',
  managerPhone: '01711-223344',
  currentMonth: '2026-11',
  address: 'মিরপুর-১০, ঢাকা-১২১৬',
  defaultMealRateAlert: 65,
};

export const DEMO_MEMBERS: Member[] = [
  {
    id: 'm1',
    name: 'মোঃ আলিফ হোসেন',
    phone: '01711-223344',
    openingBalance: 200,
    isActive: true,
    joinedAt: '2026-01-01',
  },
  {
    id: 'm2',
    name: 'তানভীর আহমেদ',
    phone: '01812-345678',
    openingBalance: 0,
    isActive: true,
    joinedAt: '2026-02-10',
  },
  {
    id: 'm3',
    name: 'রাফিউজ্জামান রাকিব',
    phone: '01913-456789',
    openingBalance: -150,
    isActive: true,
    joinedAt: '2026-03-05',
  },
  {
    id: 'm4',
    name: 'সাকিবুল ইসলাম',
    phone: '01614-567890',
    openingBalance: 350,
    isActive: true,
    joinedAt: '2026-04-01',
  },
  {
    id: 'm5',
    name: 'মাহমুদুল হাসান',
    phone: '01515-678901',
    openingBalance: 0,
    isActive: true,
    joinedAt: '2026-06-15',
  },
  {
    id: 'm6',
    name: 'নাঈমুর রহমান',
    phone: '01716-789012',
    openingBalance: 100,
    isActive: true,
    joinedAt: '2026-08-01',
  },
];

export const DEMO_DEPOSITS: Deposit[] = [
  {
    id: 'd1',
    memberId: 'm1',
    amount: 3500,
    date: '2026-11-02',
    note: 'নভেম্বর মাসের প্রথম জমা',
  },
  {
    id: 'd2',
    memberId: 'm2',
    amount: 3000,
    date: '2026-11-03',
    note: 'বিকাশে জমা',
  },
  {
    id: 'd3',
    memberId: 'm3',
    amount: 2500,
    date: '2026-11-04',
    note: 'নগদ জমা',
  },
  {
    id: 'd4',
    memberId: 'm4',
    amount: 4000,
    date: '2026-11-05',
    note: 'নভেম্বর মাসের জমা',
  },
  {
    id: 'd5',
    memberId: 'm5',
    amount: 3200,
    date: '2026-11-06',
    note: 'নগদ প্রদান',
  },
  {
    id: 'd6',
    memberId: 'm6',
    amount: 2800,
    date: '2026-11-08',
    note: 'নগদ জমা',
  },
  {
    id: 'd7',
    memberId: 'm2',
    amount: 1000,
    date: '2026-11-18',
    note: 'অতিরিক্ত জমা',
  },
  {
    id: 'd8',
    memberId: 'm3',
    amount: 1200,
    date: '2026-11-22',
    note: 'দ্বিতীয় কিস্তি',
  },
];

export const DEMO_MEALS: MealEntry[] = [
  // 2026-11-26
  { id: 'ml-26-1', memberId: 'm1', date: '2026-11-26', breakfast: 0.5, lunch: 1, dinner: 1 },
  { id: 'ml-26-2', memberId: 'm2', date: '2026-11-26', breakfast: 0.5, lunch: 1, dinner: 1 },
  { id: 'ml-26-3', memberId: 'm3', date: '2026-11-26', breakfast: 0, lunch: 1, dinner: 1 },
  { id: 'ml-26-4', memberId: 'm4', date: '2026-11-26', breakfast: 0.5, lunch: 1, dinner: 1 },
  { id: 'ml-26-5', memberId: 'm5', date: '2026-11-26', breakfast: 0.5, lunch: 1, dinner: 0 },
  { id: 'ml-26-6', memberId: 'm6', date: '2026-11-26', breakfast: 0.5, lunch: 1, dinner: 1 },
  // 2026-11-27
  { id: 'ml-27-1', memberId: 'm1', date: '2026-11-27', breakfast: 0.5, lunch: 1, dinner: 1 },
  { id: 'ml-27-2', memberId: 'm2', date: '2026-11-27', breakfast: 0.5, lunch: 1, dinner: 1 },
  { id: 'ml-27-3', memberId: 'm3', date: '2026-11-27', breakfast: 0.5, lunch: 1, dinner: 1 },
  { id: 'ml-27-4', memberId: 'm4', date: '2026-11-27', breakfast: 0.5, lunch: 0, dinner: 1 },
  { id: 'ml-27-5', memberId: 'm5', date: '2026-11-27', breakfast: 0.5, lunch: 1, dinner: 1 },
  { id: 'ml-27-6', memberId: 'm6', date: '2026-11-27', breakfast: 0, lunch: 1, dinner: 1 },
  // 2026-11-28
  { id: 'ml-28-1', memberId: 'm1', date: '2026-11-28', breakfast: 0.5, lunch: 1, dinner: 1 },
  { id: 'ml-28-2', memberId: 'm2', date: '2026-11-28', breakfast: 0.5, lunch: 1, dinner: 0 },
  { id: 'ml-28-3', memberId: 'm3', date: '2026-11-28', breakfast: 0.5, lunch: 1, dinner: 1 },
  { id: 'ml-28-4', memberId: 'm4', date: '2026-11-28', breakfast: 0.5, lunch: 1, dinner: 1 },
  { id: 'ml-28-5', memberId: 'm5', date: '2026-11-28', breakfast: 0.5, lunch: 1, dinner: 1 },
  { id: 'ml-28-6', memberId: 'm6', date: '2026-11-28', breakfast: 0.5, lunch: 1, dinner: 1 },
  // 2026-11-29
  { id: 'ml-29-1', memberId: 'm1', date: '2026-11-29', breakfast: 0.5, lunch: 1, dinner: 1 },
  { id: 'ml-29-2', memberId: 'm2', date: '2026-11-29', breakfast: 0.5, lunch: 1, dinner: 1 },
  { id: 'ml-29-3', memberId: 'm3', date: '2026-11-29', breakfast: 0, lunch: 1, dinner: 1 },
  { id: 'ml-29-4', memberId: 'm4', date: '2026-11-29', breakfast: 0.5, lunch: 1, dinner: 1 },
  { id: 'ml-29-5', memberId: 'm5', date: '2026-11-29', breakfast: 0.5, lunch: 1, dinner: 1 },
  { id: 'ml-29-6', memberId: 'm6', date: '2026-11-29', breakfast: 0.5, lunch: 0, dinner: 1 },
  // 2026-11-30 (Today)
  { id: 'ml-30-1', memberId: 'm1', date: '2026-11-30', breakfast: 0.5, lunch: 1, dinner: 1 },
  { id: 'ml-30-2', memberId: 'm2', date: '2026-11-30', breakfast: 0.5, lunch: 1, dinner: 1 },
  { id: 'ml-30-3', memberId: 'm3', date: '2026-11-30', breakfast: 0.5, lunch: 1, dinner: 0 },
  { id: 'ml-30-4', memberId: 'm4', date: '2026-11-30', breakfast: 0.5, lunch: 1, dinner: 1 },
  { id: 'ml-30-5', memberId: 'm5', date: '2026-11-30', breakfast: 0, lunch: 1, dinner: 1 },
  { id: 'ml-30-6', memberId: 'm6', date: '2026-11-30', breakfast: 0.5, lunch: 1, dinner: 1 },
];

export const DEMO_BAZAR_RECORDS: BazarRecord[] = [
  {
    id: 'b1',
    date: '2026-11-29',
    buyerName: 'মোঃ আলিফ হোসেন',
    totalAmount: 1850,
    note: 'চাল, ডাল, মুরগি ও সবজি',
    images: [
      createSampleReceiptSvg('কাঁচাবাজার ও মুদি', '৳১,৮৫০', '২৯ নভেম্বর ২০২৬'),
    ],
  },
  {
    id: 'b2',
    date: '2026-11-27',
    buyerName: 'তানভীর আহমেদ',
    totalAmount: 1420,
    note: 'মাছ, আলু, পেঁয়াজ ও তেল',
    images: [
      createSampleReceiptSvg('মাছ ও সবজি বাজার', '৳১,৪২০', '২৭ নভেম্বর ২০২৬'),
    ],
  },
  {
    id: 'b3',
    date: '2026-11-25',
    buyerName: 'সাকিবুল ইসলাম',
    totalAmount: 1980,
    note: 'মাসিক মুদি বাজার ও ডিম',
    images: [
      createSampleReceiptSvg('মুদি বাজার', '৳১,৯৮০', '২৫ নভেম্বর ২০২৬'),
    ],
  },
  {
    id: 'b4',
    date: '2026-11-22',
    buyerName: 'রাফিউজ্জামান রাকিব',
    totalAmount: 1150,
    note: 'সবজি, ডাল ও মশলা',
    images: [],
  },
];

export const DEMO_OTHER_EXPENSES: OtherExpense[] = [
  {
    id: 'oe1',
    category: 'গ্যাস বিল',
    amount: 1200,
    date: '2026-11-05',
    description: 'নভেম্বর মাসের লাইন গ্যাস বিল',
  },
  {
    id: 'oe2',
    category: 'বিদ্যুৎ বিল',
    amount: 1650,
    date: '2026-11-10',
    description: 'বিদ্যুৎ বিল (নভেম্বর)',
  },
  {
    id: 'oe3',
    category: 'ওয়াইফাই বিল',
    amount: 800,
    date: '2026-11-12',
    description: 'মাসিক ইন্টারনেট বিল',
  },
  {
    id: 'oe4',
    category: 'পরিচ্ছন্নতা',
    amount: 600,
    date: '2026-11-15',
    description: 'বুয়া ও ময়লার বিল',
  },
];

export const DEMO_FOOD_MENUS: DailyFoodMenu[] = [
  {
    id: 'fm-30',
    date: '2026-11-30',
    breakfast: 'পরোটা, ডিম ভাজি ও চা',
    lunch: 'সাদা ভাত, রুই মাছ ভুনা ও মসুর ডাল',
    dinner: 'ভাত, মুরগির মাংস ও আলু ভর্তা',
  },
  {
    id: 'fm-29',
    date: '2026-11-29',
    breakfast: 'খিচুড়ি ও ডিম',
    lunch: 'ভাত, মুরগির ঝোল, সবজি ও ডাল',
    dinner: 'ভাত, পাঙ্গাস মাছ ও শাক ভাজি',
  },
  {
    id: 'fm-28',
    date: '2026-11-28',
    breakfast: 'রুটি, সবজি ও ডিম',
    lunch: 'ভাত, তেলাপিয়া মাছ ও পাতলা ডাল',
    dinner: 'ভাত, ডিম কারি ও বেগুন ভাজি',
  },
];
