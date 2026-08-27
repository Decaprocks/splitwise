'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users2,
  Plus,
  History,
  User,
  BarChart3,
} from 'lucide-react';
import { AddExpenseModal } from '../modals/AddExpenseModal';

export function MobileBottomNav() {
  const pathname = usePathname();
  const [showAddExpense, setShowAddExpense] = useState(false);

  const navItems = [
    { label: 'Home', href: '/', icon: LayoutDashboard },
    { label: 'Groups', href: '/groups', icon: Users2 },
    { label: 'Analytics', href: '/analytics', icon: BarChart3 },
    { label: 'Activity', href: '/activity', icon: History },
    { label: 'Account', href: '/profile', icon: User },
  ];

  return (
    <>
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-t border-slate-200 dark:border-slate-800 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] pb-[env(safe-area-inset-bottom,8px)]">
        <div className="flex items-center justify-around px-2 py-1.5 relative">
          {/* Left 2 Items */}
          {navItems.slice(0, 2).map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center flex-1 py-1.5 text-[10px] font-semibold transition-all ${
                  isActive
                    ? 'text-emerald-600 dark:text-emerald-400 font-bold scale-105'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Icon
                  className={`w-5 h-5 mb-0.5 transition-transform ${
                    isActive ? 'stroke-[2.5px]' : 'stroke-2'
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}

          {/* Floating Center Add Expense Action */}
          <div className="flex-1 flex justify-center -mt-6">
            <button
              onClick={() => setShowAddExpense(true)}
              aria-label="Add Expense"
              className="w-13 h-13 rounded-full bg-gradient-to-tr from-emerald-600 via-teal-500 to-emerald-400 text-white flex items-center justify-center shadow-lg shadow-emerald-500/40 active:scale-90 hover:scale-105 transition-all border-4 border-white dark:border-slate-900"
            >
              <Plus className="w-7 h-7 stroke-[2.5px]" />
            </button>
          </div>

          {/* Right 2 Items */}
          {navItems.slice(3, 5).map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center flex-1 py-1.5 text-[10px] font-semibold transition-all ${
                  isActive
                    ? 'text-emerald-600 dark:text-emerald-400 font-bold scale-105'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Icon
                  className={`w-5 h-5 mb-0.5 transition-transform ${
                    isActive ? 'stroke-[2.5px]' : 'stroke-2'
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {showAddExpense && (
        <AddExpenseModal onClose={() => setShowAddExpense(false)} />
      )}
    </>
  );
}
