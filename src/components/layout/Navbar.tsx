'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useApp } from '@/context/AppContext';
import { SUPPORTED_CURRENCIES } from '@/lib/currencies';
import {
  Wallet,
  Plus,
  Users,
  Sparkles,
  ChevronDown,
  Globe,
  LogOut,
  UserCheck,
  Zap,
} from 'lucide-react';
import { UserSwitcherModal } from './UserSwitcherModal';
import { AddExpenseModal } from '../modals/AddExpenseModal';
import { CreateGroupModal } from '../modals/CreateGroupModal';

export function Navbar() {
  const { currentUser } = useAuth();
  if (!currentUser) return null;
  const { selectedCurrency, setSelectedCurrency } = useApp();
  const [showUserModal, setShowUserModal] = useState(false);
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [showCurrencyMenu, setShowCurrencyMenu] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform">
              <Wallet className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-black text-xl tracking-tight bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
                Splitwise
              </span>
              <span className="hidden sm:inline-block ml-1.5 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 rounded-md">
                Pro
              </span>
            </div>
          </Link>

          {/* Center Navigation for Desktop */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100 dark:bg-slate-800/60 p-1 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
            <Link
              href="/"
              className="px-3.5 py-1.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-emerald-600 dark:hover:text-emerald-400 rounded-lg hover:bg-white dark:hover:bg-slate-700 transition"
            >
              Dashboard
            </Link>
            <Link
              href="/groups"
              className="px-3.5 py-1.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-emerald-600 dark:hover:text-emerald-400 rounded-lg hover:bg-white dark:hover:bg-slate-700 transition"
            >
              Groups
            </Link>
            <Link
              href="/friends"
              className="px-3.5 py-1.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-emerald-600 dark:hover:text-emerald-400 rounded-lg hover:bg-white dark:hover:bg-slate-700 transition"
            >
              Friends
            </Link>
            <Link
              href="/activity"
              className="px-3.5 py-1.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-emerald-600 dark:hover:text-emerald-400 rounded-lg hover:bg-white dark:hover:bg-slate-700 transition"
            >
              Activity
            </Link>
            <Link
              href="/analytics"
              className="px-3.5 py-1.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-emerald-600 dark:hover:text-emerald-400 rounded-lg hover:bg-white dark:hover:bg-slate-700 transition"
            >
              Analytics
            </Link>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Currency Picker */}
            <div className="relative">
              <button
                onClick={() => setShowCurrencyMenu(!showCurrencyMenu)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition"
                title="Change Currency"
              >
                <Globe className="w-3.5 h-3.5 text-emerald-500" />
                <span>{selectedCurrency}</span>
                <ChevronDown className="w-3 h-3 opacity-60" />
              </button>

              {showCurrencyMenu && (
                <div
                  className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100"
                  onClick={() => setShowCurrencyMenu(false)}
                >
                  <div className="px-3 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    Select Currency
                  </div>
                  {SUPPORTED_CURRENCIES.map((curr) => (
                    <button
                      key={curr.code}
                      onClick={() => setSelectedCurrency(curr.code)}
                      className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-emerald-50 dark:hover:bg-emerald-950/40 ${
                        selectedCurrency === curr.code
                          ? 'font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50/60 dark:bg-emerald-950/30'
                          : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <span>
                        {curr.symbol} {curr.name}
                      </span>
                      <span className="text-[10px] opacity-60">{curr.code}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Desktop Add Expense Button */}
            <button
              onClick={() => setShowAddExpense(true)}
              className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 active:scale-95 rounded-xl shadow-sm shadow-emerald-600/30 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Add Expense</span>
            </button>

            {/* User Profile / Switcher Avatar */}
            <button
              onClick={() => setShowUserModal(true)}
              className="flex items-center gap-2 p-1 pl-1.5 pr-2.5 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-emerald-500 transition group"
              title="Switch user or Sign in with Google"
            >
              <div className="w-7 h-7 rounded-full overflow-hidden ring-2 ring-emerald-500/40 group-hover:ring-emerald-500 transition">
                <img
                  src={currentUser!.avatar}
                  alt={currentUser!.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="hidden lg:flex flex-col text-left">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate max-w-[100px]">
                  {currentUser!.name.split(' ')[0]}
                </span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-500 transition" />
            </button>
          </div>
        </div>
      </header>

      {/* Modals triggered from navbar */}
      {showUserModal && (
        <UserSwitcherModal onClose={() => setShowUserModal(false)} />
      )}
      {showAddExpense && (
        <AddExpenseModal onClose={() => setShowAddExpense(false)} />
      )}
      {showCreateGroup && (
        <CreateGroupModal onClose={() => setShowCreateGroup(false)} />
      )}
    </>
  );
}
