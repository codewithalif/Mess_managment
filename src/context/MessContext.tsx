'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  BazarRecord,
  DailyFoodMenu,
  Deposit,
  MealEntry,
  Member,
  MemberAccountSummary,
  MessSettings,
  MonthlySummary,
  OtherExpense,
} from '@/types/mess';
import {
  calculateMessAccounting,
  formatBDT,
  getDhakaToday,
} from '@/lib/accounting';
import { createClient } from '@/lib/supabase/client';

const DEFAULT_SETTINGS: MessSettings = {
  messName: 'সবুজ বাংলা মেস',
  managerName: 'ম্যানেজার',
  managerPhone: '',
  currentMonth: '2026-11',
  address: '',
  defaultMealRateAlert: 65,
};

interface MessContextValue {
  members: Member[];
  meals: MealEntry[];
  deposits: Deposit[];
  bazarRecords: BazarRecord[];
  otherExpenses: OtherExpense[];
  foodMenus: DailyFoodMenu[];
  settings: MessSettings;
  summary: MonthlySummary;
  memberSummaries: MemberAccountSummary[];
  todayDate: string;
  isAdmin: boolean;
  isLoggedIn: boolean;
  loading: boolean;
  error: string | null;
  refreshData: () => Promise<void>;
  signOut: () => Promise<void>;
  displayMoney: (amount: number) => string;

  // Member actions
  addMember: (data: Omit<Member, 'id'>) => Promise<void>;
  updateMember: (id: string, data: Partial<Member>) => Promise<void>;
  deleteMember: (id: string) => Promise<void>;

  // Meal actions
  upsertMeal: (
    memberId: string,
    date: string,
    field: 'breakfast' | 'lunch' | 'dinner',
    value: number
  ) => Promise<void>;
  upsertMealsForDate: (
    date: string,
    entries: Array<{
      memberId: string;
      breakfast: number;
      lunch: number;
      dinner: number;
    }>
  ) => Promise<void>;

  // Deposit actions
  addDeposit: (data: Omit<Deposit, 'id'>) => Promise<void>;
  updateDeposit: (id: string, data: Omit<Deposit, 'id'>) => Promise<void>;
  deleteDeposit: (id: string) => Promise<void>;

  // Bazar actions
  addBazarRecord: (data: Omit<BazarRecord, 'id'>) => Promise<void>;
  updateBazarRecord: (id: string, data: Omit<BazarRecord, 'id'>) => Promise<void>;
  deleteBazarRecord: (id: string) => Promise<void>;
  uploadBazarImage: (file: File) => Promise<string>;

  // Other Expense actions
  addOtherExpense: (data: Omit<OtherExpense, 'id'>) => Promise<void>;
  updateOtherExpense: (
    id: string,
    data: Omit<OtherExpense, 'id'>
  ) => Promise<void>;
  deleteOtherExpense: (id: string) => Promise<void>;

  // Daily Food Menu actions
  upsertFoodMenu: (data: Omit<DailyFoodMenu, 'id'>) => Promise<void>;
  deleteFoodMenu: (id: string) => Promise<void>;

  // Settings actions
  updateSettings: (data: Partial<MessSettings>) => Promise<void>;
}

const MessContext = createContext<MessContextValue | null>(null);

export function MessProvider({ children }: { children: React.ReactNode }) {
  const supabase = useMemo(() => createClient(), []);

  const [members, setMembers] = useState<Member[]>([]);
  const [meals, setMeals] = useState<MealEntry[]>([]);
  const [deposits, setDeposits] = useState<Deposit[]>([]);
  const [bazarRecords, setBazarRecords] = useState<BazarRecord[]>([]);
  const [otherExpenses, setOtherExpenses] = useState<OtherExpense[]>([]);
  const [foodMenus, setFoodMenus] = useState<DailyFoodMenu[]>([]);
  const [settings, setSettings] = useState<MessSettings>(DEFAULT_SETTINGS);
  const [todayDate, setTodayDate] = useState<string>('2026-11-30');
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setTodayDate(getDhakaToday());
  }, []);

  const refreshData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [
        { data: authData },
        membersRes,
        mealsRes,
        depositsRes,
        bazarRes,
        expensesRes,
        foodRes,
        settingsRes,
      ] = await Promise.all([
        supabase.auth.getUser(),
        supabase.from('members').select('*').order('joined_at', { ascending: true }),
        supabase.from('meals').select('*'),
        supabase.from('deposits').select('*').order('date', { ascending: false }),
        supabase.from('bazar').select('*').order('date', { ascending: false }),
        supabase.from('expenses').select('*').order('date', { ascending: false }),
        supabase.from('daily_food').select('*').order('date', { ascending: false }),
        supabase.from('settings').select('*').eq('id', 1).maybeSingle(),
      ]);

      setIsAdmin(authData.user?.app_metadata?.role === 'admin');
      setIsLoggedIn(!!authData.user);

      if (membersRes.error) throw membersRes.error;
      if (mealsRes.error) throw mealsRes.error;
      if (depositsRes.error) throw depositsRes.error;
      if (bazarRes.error) throw bazarRes.error;
      if (expensesRes.error) throw expensesRes.error;
      if (foodRes.error) throw foodRes.error;

      setMembers(
        (membersRes.data ?? []).map((m) => ({
          id: m.id,
          name: m.name,
          phone: m.phone,
          roomNumber: m.room_number ?? '',
          note: m.note ?? '',
          openingBalance: Number(m.opening_balance ?? 0),
          isActive: Boolean(m.is_active),
          joinedAt: m.joined_at,
        }))
      );

      setMeals(
        (mealsRes.data ?? []).map((m) => ({
          id: m.id,
          memberId: m.member_id,
          date: m.date,
          breakfast: Number(m.breakfast ?? 0),
          lunch: Number(m.lunch ?? 0),
          dinner: Number(m.dinner ?? 0),
        }))
      );

      setDeposits(
        (depositsRes.data ?? []).map((d) => ({
          id: d.id,
          memberId: d.member_id,
          amount: Number(d.amount ?? 0),
          date: d.date,
          note: d.note ?? '',
        }))
      );

      setBazarRecords(
        (bazarRes.data ?? []).map((b) => ({
          id: b.id,
          date: b.date,
          buyerName: b.buyer_name,
          totalAmount: Number(b.total_amount ?? 0),
          note: b.note ?? '',
          isPaid: b.is_paid ?? true,
          images: Array.isArray(b.images) ? b.images : [],
        }))
      );

      setOtherExpenses(
        (expensesRes.data ?? []).map((e) => ({
          id: e.id,
          category: e.category,
          amount: Number(e.amount ?? 0),
          date: e.date,
          description: e.description ?? '',
        }))
      );

      setFoodMenus(
        (foodRes.data ?? []).map((f) => ({
          id: f.id,
          date: f.date,
          breakfast: f.breakfast ?? '',
          lunch: f.lunch ?? '',
          dinner: f.dinner ?? '',
        }))
      );

      if (settingsRes.data) {
        setSettings({
          messName: settingsRes.data.mess_name,
          managerName: settingsRes.data.manager_name,
          managerPhone: settingsRes.data.manager_phone,
          currentMonth: settingsRes.data.current_month,
          address: settingsRes.data.address,
          defaultMealRateAlert: Number(
            settingsRes.data.default_meal_rate_alert ?? 65
          ),
        });
      }
    } catch (err: unknown) {
      const supaErr = err as { message?: string; code?: string };
      const msg =
        err instanceof Error
          ? err.message
          : supaErr?.message
            ? `ডাটাবেস ত্রুটি: ${supaErr.message}`
            : 'ডাটাবেস থেকে তথ্য লোড করতে সমস্যা হয়েছে।';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    refreshData();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      refreshData();
    });
    return () => subscription.unsubscribe();
  }, [refreshData, supabase]);

  const signOut = async () => {
    await supabase.auth.signOut();
    setIsAdmin(false);
    setIsLoggedIn(false);
    window.location.href = '/';
  };

  const displayMoney = useCallback(
    (amount: number) => (isLoggedIn ? formatBDT(amount) : '৳ •••'),
    [isLoggedIn]
  );

  const { summary, memberSummaries } = useMemo(
    () =>
      calculateMessAccounting(
        members,
        meals,
        deposits,
        bazarRecords,
        otherExpenses,
        todayDate
      ),
    [members, meals, deposits, bazarRecords, otherExpenses, todayDate]
  );

  // Member CRUD
  const addMember = async (data: Omit<Member, 'id'>) => {
    const { error: err } = await supabase.from('members').insert({
      name: data.name,
      phone: data.phone,
      room_number: data.roomNumber ?? '',
      note: data.note ?? '',
      opening_balance: data.openingBalance,
      is_active: data.isActive,
      joined_at: data.joinedAt || todayDate,
    });
    if (err) throw err;
    await refreshData();
  };

  const updateMember = async (id: string, data: Partial<Member>) => {
    const payload: Record<string, unknown> = {};
    if (data.name !== undefined) payload.name = data.name;
    if (data.phone !== undefined) payload.phone = data.phone;
    if (data.roomNumber !== undefined) payload.room_number = data.roomNumber;
    if (data.note !== undefined) payload.note = data.note;
    if (data.openingBalance !== undefined)
      payload.opening_balance = data.openingBalance;
    if (data.isActive !== undefined) payload.is_active = data.isActive;
    if (data.joinedAt !== undefined) payload.joined_at = data.joinedAt;

    const { error: err } = await supabase
      .from('members')
      .update(payload)
      .eq('id', id);
    if (err) throw err;
    await refreshData();
  };

  const deleteMember = async (id: string) => {
    const { error: err } = await supabase.from('members').delete().eq('id', id);
    if (err) throw err;
    await refreshData();
  };

  // Meal CRUD
  const upsertMeal = async (
    memberId: string,
    date: string,
    field: 'breakfast' | 'lunch' | 'dinner',
    value: number
  ) => {
    const safeValue = Math.max(0, value);
    const existing = meals.find(
      (m) => m.memberId === memberId && m.date === date
    );
    const payload = {
      member_id: memberId,
      date,
      breakfast: field === 'breakfast' ? safeValue : existing?.breakfast ?? 0,
      lunch: field === 'lunch' ? safeValue : existing?.lunch ?? 0,
      dinner: field === 'dinner' ? safeValue : existing?.dinner ?? 0,
    };

    const { error: err } = await supabase
      .from('meals')
      .upsert(payload, { onConflict: 'member_id,date' });
    if (err) throw err;
    await refreshData();
  };

  const upsertMealsForDate = async (
    date: string,
    entries: Array<{
      memberId: string;
      breakfast: number;
      lunch: number;
      dinner: number;
    }>
  ) => {
    if (entries.length === 0) return;
    const payload = entries.map((e) => ({
      member_id: e.memberId,
      date,
      breakfast: Math.max(0, e.breakfast),
      lunch: Math.max(0, e.lunch),
      dinner: Math.max(0, e.dinner),
    }));
    const { error: err } = await supabase
      .from('meals')
      .upsert(payload, { onConflict: 'member_id,date' });
    if (err) throw err;
    await refreshData();
  };

  // Deposit CRUD
  const addDeposit = async (data: Omit<Deposit, 'id'>) => {
    const { error: err } = await supabase.from('deposits').insert({
      member_id: data.memberId,
      amount: data.amount,
      date: data.date,
      note: data.note,
    });
    if (err) throw err;
    await refreshData();
  };

  const deleteDeposit = async (id: string) => {
    const { error: err } = await supabase.from('deposits').delete().eq('id', id);
    if (err) throw err;
    await refreshData();
  };

  const updateDeposit = async (id: string, data: Omit<Deposit, 'id'>) => {
    const { error: err } = await supabase
      .from('deposits')
      .update({
        member_id: data.memberId,
        amount: data.amount,
        date: data.date,
        note: data.note,
      })
      .eq('id', id);
    if (err) throw err;
    await refreshData();
  };

  // Bazar CRUD & Storage Upload
  const uploadBazarImage = async (file: File): Promise<string> => {
    const ext = file.name.split('.').pop() || 'jpg';
    const filePath = `${todayDate}/${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 8)}.${ext}`;

    const { error: uploadErr } = await supabase.storage
      .from('bazar-images')
      .upload(filePath, file, { upsert: false });

    if (uploadErr) throw uploadErr;

    const { data } = supabase.storage
      .from('bazar-images')
      .getPublicUrl(filePath);

    return data.publicUrl;
  };

  const addBazarRecord = async (data: Omit<BazarRecord, 'id'>) => {
    const { error: err } = await supabase.from('bazar').insert({
      date: data.date,
      buyer_name: data.buyerName,
      total_amount: data.totalAmount,
      note: data.note ?? '',
      is_paid: data.isPaid ?? true,
      images: data.images,
    });
    if (err) throw err;
    await refreshData();
  };

  const updateBazarRecord = async (
    id: string,
    data: Omit<BazarRecord, 'id'>
  ) => {
    const { error: err } = await supabase
      .from('bazar')
      .update({
        date: data.date,
        buyer_name: data.buyerName,
        total_amount: data.totalAmount,
        note: data.note ?? '',
        is_paid: data.isPaid ?? true,
        images: data.images,
      })
      .eq('id', id);
    if (err) throw err;
    await refreshData();
  };

  const deleteBazarRecord = async (id: string) => {
    const { error: err } = await supabase.from('bazar').delete().eq('id', id);
    if (err) throw err;
    await refreshData();
  };

  // Other Expense CRUD
  const addOtherExpense = async (data: Omit<OtherExpense, 'id'>) => {
    const { error: err } = await supabase.from('expenses').insert({
      category: data.category,
      amount: data.amount,
      date: data.date,
      description: data.description,
    });
    if (err) throw err;
    await refreshData();
  };

  const deleteOtherExpense = async (id: string) => {
    const { error: err } = await supabase.from('expenses').delete().eq('id', id);
    if (err) throw err;
    await refreshData();
  };

  const updateOtherExpense = async (
    id: string,
    data: Omit<OtherExpense, 'id'>
  ) => {
    const { error: err } = await supabase
      .from('expenses')
      .update({
        category: data.category,
        amount: data.amount,
        date: data.date,
        description: data.description,
      })
      .eq('id', id);
    if (err) throw err;
    await refreshData();
  };

  // Daily Food Menu CRUD
  const upsertFoodMenu = async (data: Omit<DailyFoodMenu, 'id'>) => {
    const { error: err } = await supabase
      .from('daily_food')
      .upsert(
        {
          date: data.date,
          breakfast: data.breakfast,
          lunch: data.lunch,
          dinner: data.dinner,
        },
        { onConflict: 'date' }
      );
    if (err) throw err;
    await refreshData();
  };

  const deleteFoodMenu = async (id: string) => {
    const { error: err } = await supabase
      .from('daily_food')
      .delete()
      .eq('id', id);
    if (err) throw err;
    await refreshData();
  };

  // Settings
  const updateSettings = async (data: Partial<MessSettings>) => {
    const payload: Record<string, unknown> = {};
    if (data.messName !== undefined) payload.mess_name = data.messName;
    if (data.managerName !== undefined) payload.manager_name = data.managerName;
    if (data.managerPhone !== undefined)
      payload.manager_phone = data.managerPhone;
    if (data.currentMonth !== undefined)
      payload.current_month = data.currentMonth;
    if (data.address !== undefined) payload.address = data.address;
    if (data.defaultMealRateAlert !== undefined)
      payload.default_meal_rate_alert = data.defaultMealRateAlert;

    const { error: err } = await supabase
      .from('settings')
      .update(payload)
      .eq('id', 1);
    if (err) throw err;
    await refreshData();
  };

  return (
    <MessContext.Provider
      value={{
        members,
        meals,
        deposits,
        bazarRecords,
        otherExpenses,
        foodMenus,
        settings,
        summary,
        memberSummaries,
        todayDate,
        isAdmin,
        isLoggedIn,
        loading,
        error,
        refreshData,
        signOut,
        displayMoney,
        addMember,
        updateMember,
        deleteMember,
        upsertMeal,
        upsertMealsForDate,
        addDeposit,
        updateDeposit,
        deleteDeposit,
        addBazarRecord,
        updateBazarRecord,
        deleteBazarRecord,
        uploadBazarImage,
        addOtherExpense,
        updateOtherExpense,
        deleteOtherExpense,
        upsertFoodMenu,
        deleteFoodMenu,
        updateSettings,
      }}
    >
      {children}
    </MessContext.Provider>
  );
}

export function useMess() {
  const ctx = useContext(MessContext);
  if (!ctx) {
    throw new Error('useMess must be used inside MessProvider');
  }
  return ctx;
}
