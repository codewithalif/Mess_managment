'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  UtensilsCrossed,
  ChefHat,
  Wallet,
  ShoppingBasket,
  Receipt,
  FileBarChart,
  Settings,
  Menu,
  X,
  Utensils,
  LogIn,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { useMess } from '@/context/MessContext';
import { formatBengaliMonth } from '@/lib/accounting';

const NAV_ITEMS = [
  { href: '/', label: 'ড্যাশবোর্ড', icon: LayoutDashboard },
  { href: '/members', label: 'সদস্যবৃন্দ', icon: Users },
  { href: '/meals', label: 'মিল হিসাব', icon: UtensilsCrossed },
  { href: '/food', label: 'দৈনিক খাবার', icon: ChefHat },
  { href: '/deposits', label: 'জমা টাকা', icon: Wallet },
  { href: '/bazar', label: 'দৈনিক বাজার', icon: ShoppingBasket },
  { href: '/expenses', label: 'অন্যান্য খরচ', icon: Receipt },
  { href: '/reports', label: 'রিপোর্ট', icon: FileBarChart },
  { href: '/settings', label: 'সেটিংস', icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { settings, isAdmin, isLoggedIn, signOut, loading, error } = useMess();

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  const AdminProfile = () => (
    <div className="bg-emerald-50 rounded-xl p-3 border border-emerald-100">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
          <ShieldCheck className="w-3.5 h-3.5" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-bold text-emerald-800 truncate">
            {settings.managerName}
          </p>
          <p className="text-[10px] text-emerald-600">অ্যাডমিন</p>
        </div>
      </div>
      <p className="text-xs text-slate-500 mb-2 truncate">{settings.managerPhone}</p>
      <button
        onClick={signOut}
        className="w-full flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg bg-white border border-emerald-200 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors"
      >
        <LogOut className="w-3 h-3" />
        <span>লগআউট</span>
      </button>
    </div>
  );

  const LoginButton = () => (
    <Link
      href="/login"
      className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700 transition-colors"
    >
      <LogIn className="w-3.5 h-3.5" />
      <span>ম্যানেজার লগইন</span>
    </Link>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-slate-200 z-30">
        <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm">
            <Utensils className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1
              className="font-bold text-slate-900 truncate text-base"
              suppressHydrationWarning
            >
              {settings.messName}
            </h1>
            <p
              className="text-xs text-emerald-600 font-medium"
              suppressHydrationWarning
            >
              {formatBengaliMonth(settings.currentMonth)}
            </p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon
                  className={`w-5 h-5 ${
                    active ? 'text-emerald-600' : 'text-slate-400'
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-100">
          {isLoggedIn ? <AdminProfile /> : <LoginButton />}
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-30 bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
            <Utensils className="w-4 h-4" />
          </div>
          <div>
            <h1
              className="font-bold text-slate-900 text-sm leading-tight"
              suppressHydrationWarning
            >
              {settings.messName}
            </h1>
            <p
              className="text-[11px] text-emerald-600 font-medium"
              suppressHydrationWarning
            >
              {formatBengaliMonth(settings.currentMonth)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isLoggedIn && (
            <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">
              <ShieldCheck className="w-3 h-3" />
              অ্যাডমিন
            </span>
          )}
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            aria-label="মেনু খুলুন"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-72 max-w-[80vw] bg-white h-full shadow-xl flex flex-col z-10">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
                  <Utensils className="w-4 h-4" />
                </div>
                <span className="font-bold text-slate-900">
                  {settings.messName}
                </span>
              </div>
              <button
                onClick={() => setMobileOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                aria-label="মেনু বন্ধ করুন"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                      active
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Icon
                      className={`w-5 h-5 ${
                        active ? 'text-emerald-600' : 'text-slate-400'
                      }`}
                    />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="p-4 border-t border-slate-100">
              {isLoggedIn ? <AdminProfile /> : <LoginButton />}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 lg:pl-64">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {error && (
            <div className="mb-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
              {error}
            </div>
          )}
          {/* Always render children so Next.js instant navigation works.
              Show a full-page overlay spinner while Supabase data loads. */}
          <div className="relative">
            {loading && (
              <div className="fixed inset-0 z-40 bg-white/70 backdrop-blur-xs flex items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-9 h-9 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin" />
                  <p className="text-sm font-medium text-slate-600">ডাটা লোড হচ্ছে...</p>
                </div>
              </div>
            )}
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
