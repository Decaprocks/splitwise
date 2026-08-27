'use client';

import React from 'react';
import { Expense, GroupMember } from '@/lib/types';
import { CATEGORIES } from '@/lib/categories';
import { formatCurrency } from '@/lib/currencies';
import {
  PieChart,
  TrendingUp,
  CreditCard,
  Users,
  Utensils,
  Wine,
  Car,
  Hotel,
  Plane,
  ShoppingBasket,
  Ticket,
  ShoppingBag,
  Zap,
  Receipt,
} from 'lucide-react';

interface SpendingChartsProps {
  expenses: Expense[];
  members?: GroupMember[];
  currency?: string;
}

const ICONS: Record<string, any> = {
  food: Utensils,
  drinks: Wine,
  transport: Car,
  lodging: Hotel,
  flights: Plane,
  groceries: ShoppingBasket,
  entertainment: Ticket,
  shopping: ShoppingBag,
  utilities: Zap,
  general: Receipt,
};

export function SpendingCharts({ expenses, members = [], currency = 'INR' }: SpendingChartsProps) {
  // Filter out pure settlement transactions for spending statistics
  const nonSettlementExpenses = expenses.filter((e) => !e.isSettlement);

  const totalSpend = nonSettlementExpenses.reduce((acc, curr) => acc + curr.amount, 0);

  // Group by category
  const categoryTotals: Record<string, number> = {};
  nonSettlementExpenses.forEach((e) => {
    categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.amount;
  });

  const sortedCategories = Object.entries(categoryTotals)
    .map(([cat, amt]) => ({
      category: cat,
      amount: amt,
      percentage: totalSpend > 0 ? Math.round((amt / totalSpend) * 100) : 0,
      info: CATEGORIES[cat as keyof typeof CATEGORIES] || CATEGORIES.general,
    }))
    .sort((a, b) => b.amount - a.amount);

  // Spending per payer
  const payerTotals: Record<string, number> = {};
  nonSettlementExpenses.forEach((e) => {
    payerTotals[e.paidBy] = (payerTotals[e.paidBy] || 0) + e.amount;
  });

  const sortedPayers = Object.entries(payerTotals)
    .map(([payerId, amt]) => {
      const member = members.find((m) => m.id === payerId);
      return {
        id: payerId,
        name: member?.name || 'Unknown',
        avatar: member?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
        amount: amt,
        percentage: totalSpend > 0 ? Math.round((amt / totalSpend) * 100) : 0,
      };
    })
    .sort((a, b) => b.amount - a.amount);

  return (
    <div className="space-y-6">
      {/* Top Stat Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-xs">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Total Spending
            </span>
            <CreditCard className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900 dark:text-slate-100">
            {formatCurrency(totalSpend, currency)}
          </div>
          <p className="text-[10px] text-slate-400 mt-0.5">Across {nonSettlementExpenses.length} purchases</p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-xs">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Avg Per Person
            </span>
            <Users className="w-4 h-4 text-teal-500" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900 dark:text-slate-100">
            {formatCurrency(
              members.length > 0 ? totalSpend / members.length : totalSpend,
              currency
            )}
          </div>
          <p className="text-[10px] text-slate-400 mt-0.5">{members.length || 1} group members</p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-xs">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Top Category
            </span>
            <TrendingUp className="w-4 h-4 text-pink-500" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900 dark:text-slate-100 truncate">
            {sortedCategories[0]?.info.name.split(' ')[0] || 'None'}
          </div>
          <p className="text-[10px] text-slate-400 mt-0.5">
            {sortedCategories[0] ? `${sortedCategories[0].percentage}% of total` : 'No data yet'}
          </p>
        </div>
      </div>

      {/* Category Breakdown Progress Bars */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Spending by Category
          </h4>
          <span className="text-[11px] text-slate-400">{sortedCategories.length} categories</span>
        </div>

        {sortedCategories.length === 0 ? (
          <p className="text-xs text-slate-400 py-4 text-center">No categorized expenses recorded yet.</p>
        ) : (
          <div className="space-y-3.5">
            {sortedCategories.map((item) => {
              const IconComp = ICONS[item.category] || Receipt;
              return (
                <div key={item.category} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-6 h-6 rounded-lg flex items-center justify-center text-white shadow-xs"
                        style={{ backgroundColor: item.info.color }}
                      >
                        <IconComp className="w-3.5 h-3.5" />
                      </div>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {item.info.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 dark:text-slate-100">
                        {formatCurrency(item.amount, currency)}
                      </span>
                      <span className="text-[10px] font-bold text-slate-400 w-8 text-right">
                        {item.percentage}%
                      </span>
                    </div>
                  </div>

                  {/* Visual Bar */}
                  <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${item.percentage}%`,
                        backgroundColor: item.info.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Top Spenders (Who paid the most upfront) */}
      {sortedPayers.length > 0 && (
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Paid Upfront by Members
            </h4>
            <span className="text-[11px] text-slate-400">Total volume</span>
          </div>

          <div className="space-y-3">
            {sortedPayers.map((payer) => (
              <div key={payer.id} className="flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={payer.avatar}
                    alt={payer.name}
                    className="w-7 h-7 rounded-full object-cover shrink-0"
                  />
                  <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                    {payer.name}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-black text-slate-900 dark:text-slate-100">
                    {formatCurrency(payer.amount, currency)}
                  </span>
                  <span className="text-[10px] text-slate-400 w-7 text-right">{payer.percentage}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
