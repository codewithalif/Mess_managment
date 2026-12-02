export interface Member {
  id: string;
  name: string;
  phone: string;
  roomNumber?: string; // রুম নম্বর
  note?: string; // ছোট নোট
  openingBalance: number; // প্রারম্ভিক জের (BDT)
  isActive: boolean;
  joinedAt: string; // YYYY-MM-DD (Asia/Dhaka)
}

export interface MealEntry {
  id: string;
  memberId: string;
  date: string; // YYYY-MM-DD
  breakfast: number; // 0, 0.5, 1, etc.
  lunch: number;
  dinner: number;
}

export interface Deposit {
  id: string;
  memberId: string;
  amount: number;
  date: string; // YYYY-MM-DD
  note: string;
}

export interface BazarRecord {
  id: string;
  date: string; // YYYY-MM-DD
  buyerName: string; // যিনি বাজার করেছেন
  totalAmount: number; // মোট বাজার খরচ (শুধুমাত্র মিল সম্পর্কিত)
  note?: string;
  isPaid?: boolean; // true = পরিশোধিত, false = বাকি
  images: string[]; // Base64 data URLs or Supabase Storage URLs
}

export interface DailyFoodMenu {
  id: string;
  date: string; // YYYY-MM-DD
  breakfast: string; // সকালের নাস্তা
  lunch: string; // দুপুরের খাবার
  dinner: string; // রাতের খাবার
}

export type OtherExpenseCategory =
  | 'গ্যাস বিল'
  | 'বিদ্যুৎ বিল'
  | 'ওয়াইফাই বিল'
  | 'পরিচ্ছন্নতা'
  | 'অন্যান্য';

export interface OtherExpense {
  id: string;
  category: OtherExpenseCategory;
  amount: number;
  date: string; // YYYY-MM-DD
  description: string;
}

export interface MessSettings {
  messName: string;
  managerName: string;
  managerPhone: string;
  currentMonth: string; // YYYY-MM
  address: string;
  defaultMealRateAlert: number;
}

export interface MemberAccountSummary {
  member: Member;
  totalMeals: number;
  totalDeposits: number;
  mealCost: number;
  allocatedOtherExpense: number;
  balance: number; // Positive = অগ্রিম (Advance), Negative = বকেয়া (Due)
}

export interface MonthlySummary {
  totalMembers: number;
  totalMeals: number;
  todayTotalMeals: number;
  totalDeposits: number;
  totalBazarExpense: number; // মিল সম্পর্কিত মোট বাজার খরচ (পরিশোধিত + বাকি)
  paidBazarExpense: number; // পরিশোধিত বাজার খরচ
  dueBazarExpense: number; // বাকি বাজার খরচ
  totalOtherExpense: number; // অন্যান্য খরচ (গ্যাস, বিদ্যুৎ, ওয়াইফাই ইত্যাদি)
  mealRate: number; // মিল রেট = totalBazarExpense / totalMeals
  otherExpensePerMember: number;
  totalAdvance: number; // মোট অগ্রিম (সদস্যদের পজিটিভ ব্যালেন্সের যোগফল)
  totalDue: number; // মোট বকেয়া (সদস্যদের নেগেটিভ ব্যালেন্সের পরম মান)
}
