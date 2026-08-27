'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { SpendingCharts } from '@/components/analytics/SpendingCharts';
import { formatCurrency } from '@/lib/currencies';
import {
  BarChart3,
  TrendingUp,
  PieChart,
  Wallet,
  ArrowUpRight,
} from 'lucide-react';
import Link from 'next/link';

export default function AnalyticsPage() {
  const { expenses, groups, selectedCurrency } = useApp();

  // Derive all unique members across all groups
  const memberMap = new Map<string, { id: string; name: string; email: string; avatar: string; color: string }>();
  groups.forEach((g) => {
    g.members.forEach((m) => {
      if (!memberMap.has(m.id)) {
        memberMap.set(m.id, { id: m.id, name: m.name.replace(' (You)', ''), email: m.email || '', avatar: m.avatar || '', color: m.color || '#10B981' });
      }
    });
  });
  const allMembers = Array.from(memberMap.values());

  const totalAllSpend = expenses
    .filter((e) => !e.isSettlement)
    .reduce((acc, curr) => acc + curr.amount, 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-slate-100">
          Spending & Analytics
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Visual insights and category breakdown across all your trips and groups
        </p>
      </div>

      {/* Global Charts */}
      <SpendingCharts
        expenses={expenses}
        members={allMembers}
        currency={selectedCurrency}
      />

      {/* Group Spending Distribution */}
      <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-xs space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
          Spending by Group
        </h3>

        <div className="space-y-3">
          {groups.map((group) => {
            const groupExp = expenses.filter((e) => e.groupId === group.id && !e.isSettlement);
            const groupTotal = groupExp.reduce((a, b) => a + b.amount, 0);
            const pct = totalAllSpend > 0 ? Math.round((groupTotal / totalAllSpend) * 100) : 0;

            return (
              <div key={group.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-base">{group.emoji}</span>
                    <Link
                      href={`/groups/${group.id}`}
                      className="font-semibold text-slate-800 dark:text-slate-200 hover:text-emerald-600 truncate"
                    >
                      {group.name}
                    </Link>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 dark:text-slate-100">
                      {formatCurrency(groupTotal, group.currency)}
                    </span>
                    <span className="text-[10px] text-slate-400 w-8 text-right">{pct}%</span>
                  </div>
                </div>

                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
