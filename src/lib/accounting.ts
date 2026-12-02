import {
  BazarRecord,
  Deposit,
  MealEntry,
  Member,
  MemberAccountSummary,
  MonthlySummary,
  OtherExpense,
} from '@/types/mess';

/**
 * Convert Bengali digits (০-৯) to English digits (0-9) for numeric inputs
 */
export function toEnglishDigits(input: string): string {
  const bn = '০১২৩৪৫৬৭৮৯';
  return input
    .replace(/[০-৯]/g, (d) => String(bn.indexOf(d)))
    .replace(/[^0-9.-]/g, '');
}

/**
 * Format number as Bangladeshi Taka (৳)
 */
export function formatBDT(amount: number): string {
  const rounded = Math.round(amount * 100) / 100;
  const formatted = new Intl.NumberFormat('en-BD', {
    minimumFractionDigits: Number.isInteger(rounded) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(rounded));
  return rounded < 0 ? `-৳${formatted}` : `৳${formatted}`;
}

/**
 * Get current date string (YYYY-MM-DD) in Asia/Dhaka timezone
 */
export function getDhakaToday(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

/**
 * Format YYYY-MM-DD date into readable Bengali date
 */
export function formatBengaliDate(dateStr: string): string {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return new Intl.DateTimeFormat('bn-BD', {
    timeZone: 'Asia/Dhaka',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

/**
 * Format YYYY-MM month string into Bengali Month + Year
 */
export function formatBengaliMonth(monthStr: string): string {
  if (!monthStr) return '';
  const [year, month] = monthStr.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, 1));
  return new Intl.DateTimeFormat('bn-BD', {
    timeZone: 'Asia/Dhaka',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

/**
 * Calculate total meals for a single meal entry
 */
export function getEntryTotalMeals(entry: MealEntry): number {
  return entry.breakfast + entry.lunch + entry.dinner;
}

/**
 * Check if a person is a non-member cook (e.g. খালা (রান্না))
 * Their daily meals are tracked, but they are excluded from all money/expense calculations.
 */
export function isNonMemberCook(member: Member): boolean {
  const name = member.name.trim().toLowerCase();
  return name.includes('খালা') || name.includes('রান্না');
}

/**
 * Clean accounting calculation:
 * - Meal rate = Meal-related bazar expenses / Total meals
 * - Member meal cost = Member meals × Meal rate
 * - Other expenses are kept separate and divided equally among active billable members
 * - Balance = Opening balance + Deposits - Meal cost - Allocated other expenses
 */
export function calculateMessAccounting(
  members: Member[],
  meals: MealEntry[],
  deposits: Deposit[],
  bazarRecords: BazarRecord[],
  otherExpenses: OtherExpense[],
  todayDate: string
): {
  summary: MonthlySummary;
  memberSummaries: MemberAccountSummary[];
} {
  const activeMembers = members.filter(
    (m) => m.isActive && !isNonMemberCook(m)
  );
  const totalMembers = activeMembers.length;

  const totalMeals = meals.reduce((sum, m) => sum + getEntryTotalMeals(m), 0);
  const todayTotalMeals = meals
    .filter((m) => m.date === todayDate)
    .reduce((sum, m) => sum + getEntryTotalMeals(m), 0);

  const totalDeposits = deposits.reduce((sum, d) => sum + d.amount, 0);
  const totalBazarExpense = bazarRecords.reduce((sum, b) => sum + b.totalAmount, 0);
  const paidBazarExpense = bazarRecords
    .filter((b) => b.isPaid !== false)
    .reduce((sum, b) => sum + b.totalAmount, 0);
  const dueBazarExpense = bazarRecords
    .filter((b) => b.isPaid === false)
    .reduce((sum, b) => sum + b.totalAmount, 0);
  const totalOtherExpense = otherExpenses.reduce((sum, e) => sum + e.amount, 0);

  const mealRate = totalMeals > 0 ? totalBazarExpense / totalMeals : 0;
  const otherExpensePerMember =
    totalMembers > 0 ? totalOtherExpense / totalMembers : 0;

  const memberSummaries: MemberAccountSummary[] = members.map((member) => {
    const memberMeals = meals
      .filter((m) => m.memberId === member.id)
      .reduce((sum, m) => sum + getEntryTotalMeals(m), 0);

    if (isNonMemberCook(member)) {
      return {
        member,
        totalMeals: memberMeals,
        totalDeposits: 0,
        mealCost: 0,
        allocatedOtherExpense: 0,
        balance: 0,
      };
    }

    const memberDeposits = deposits
      .filter((d) => d.memberId === member.id)
      .reduce((sum, d) => sum + d.amount, 0);

    const mealCost = memberMeals * mealRate;
    const allocatedOtherExpense = member.isActive ? otherExpensePerMember : 0;
    const balance =
      member.openingBalance + memberDeposits - mealCost - allocatedOtherExpense;

    return {
      member,
      totalMeals: memberMeals,
      totalDeposits: memberDeposits,
      mealCost,
      allocatedOtherExpense,
      balance,
    };
  });

  const totalAdvance = memberSummaries
    .filter((s) => s.balance > 0)
    .reduce((sum, s) => sum + s.balance, 0);

  const totalDue = memberSummaries
    .filter((s) => s.balance < 0)
    .reduce((sum, s) => sum + Math.abs(s.balance), 0);

  return {
    summary: {
      totalMembers,
      totalMeals,
      todayTotalMeals,
      totalDeposits,
      totalBazarExpense,
      paidBazarExpense,
      dueBazarExpense,
      totalOtherExpense,
      mealRate,
      otherExpensePerMember,
      totalAdvance,
      totalDue,
    },
    memberSummaries,
  };
}
