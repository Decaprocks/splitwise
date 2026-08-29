'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useApp } from '@/context/AppContext';
import { formatCurrency } from '@/lib/currencies';
import { ExpenseItem } from '@/components/expenses/ExpenseItem';
import { AddExpenseModal } from '@/components/modals/AddExpenseModal';
import { CreateGroupModal } from '@/components/modals/CreateGroupModal';
import { JoinGroupModal } from '@/components/modals/JoinGroupModal';
import { SettleUpModal } from '@/components/modals/SettleUpModal';
import {
  TrendingUp,
  TrendingDown,
  Plus,
  Users2,
  HandCoins,
  ArrowRight,
  Sparkles,
  ChevronRight,
  ShieldCheck,
  Zap,
  CheckCircle2,
} from 'lucide-react';

export default function DashboardPage() {
  const { currentUser } = useAuth();
  const { groups, expenses, financials, selectedCurrency } = useApp();

  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [showJoinGroup, setShowJoinGroup] = useState(false);
  const [showSettleModal, setShowSettleModal] = useState(false);

  const { totalYouAreOwed, totalYouOwe, netBalance, groupBalances } = financials;
  const isNetPositive = netBalance > 0.01;
  const isNetNegative = netBalance < -0.01;

  // Recent 6 expenses
  const recentExpenses = [...expenses]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 6);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Hero Financial Overview Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 text-white p-5 sm:p-7 shadow-xl border border-slate-800">
        {/* Subtle decorative glow */}
        <div className="absolute -right-10 -top-10 w-48 h-48 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-10 -bottom-10 w-48 h-48 bg-teal-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-5">
          {/* Greeting & Net Balance Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
                  Welcome back, {currentUser!.name.split(' ')[0]} 👋
                </span>
              </div>
              <div className="text-xs text-slate-400">Total Net Balance</div>
              <div className="text-3xl sm:text-4xl font-black tracking-tight mt-0.5 flex items-baseline gap-2">
                {isNetPositive && (
                  <span className="text-emerald-400">
                    +{formatCurrency(netBalance, selectedCurrency)}
                  </span>
                )}
                {isNetNegative && (
                  <span className="text-orange-400">
                    -{formatCurrency(Math.abs(netBalance), selectedCurrency)}
                  </span>
                )}
                {!isNetPositive && !isNetNegative && (
                  <span className="text-slate-300">
                    {formatCurrency(0, selectedCurrency)}
                  </span>
                )}
                <span className="text-xs font-bold text-slate-400">
                  {isNetPositive
                    ? 'you are owed overall'
                    : isNetNegative
                    ? 'you owe overall'
                    : 'all settled up'}
                </span>
              </div>
            </div>

            {/* Quick Actions Buttons */}
            <div className="flex items-center gap-2 sm:gap-2.5">
              <button
                onClick={() => setShowAddExpense(true)}
                className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black shadow-lg shadow-emerald-500/25 active:scale-95 transition"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>Add Expense</span>
              </button>
              <button
                onClick={() => setShowCreateGroup(true)}
                className="flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-slate-800/80 hover:bg-slate-700 text-white text-xs font-bold border border-slate-700 active:scale-95 transition"
              >
                <Users2 className="w-4 h-4" />
                <span className="hidden sm:inline">New</span>
              </button>
              <button
                onClick={() => setShowJoinGroup(true)}
                className="flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-slate-800/80 hover:bg-slate-700 text-teal-400 text-xs font-bold border border-slate-700 active:scale-95 transition"
              >
                <Sparkles className="w-4 h-4" />
                <span className="hidden sm:inline">Join</span>
              </button>
              {groups.length > 0 && (
                <button
                  onClick={() => setShowSettleModal(true)}
                  className="flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-slate-800/80 hover:bg-slate-700 text-emerald-400 text-xs font-bold border border-slate-700 active:scale-95 transition"
                >
                  <HandCoins className="w-4 h-4" />
                  <span>Settle</span>
                </button>
              )}
            </div>
          </div>

          {/* Owed vs Owe Stat Pills */}
          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-800/80">
            <div className="p-3 rounded-2xl bg-slate-800/40 border border-slate-700/50">
              <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                <span>You are owed</span>
              </div>
              <div className="text-lg sm:text-xl font-extrabold text-emerald-400">
                {formatCurrency(totalYouAreOwed, selectedCurrency)}
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-slate-800/40 border border-slate-700/50">
              <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
                <TrendingDown className="w-3.5 h-3.5 text-orange-400" />
                <span>You owe</span>
              </div>
              <div className="text-lg sm:text-xl font-extrabold text-orange-400">
                {formatCurrency(totalYouOwe, selectedCurrency)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Active Groups Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-black tracking-tight text-slate-900 dark:text-slate-100">
              Your Groups
            </h2>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              {groups.length}
            </span>
          </div>
          <Link
            href="/groups"
            className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
          >
            <span>View All</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {groups.length === 0 ? (
          <div className="p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl space-y-3">
            <Users2 className="w-10 h-10 text-slate-400 mx-auto" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              No Groups Yet
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Create a group for your next trip, roommate expenses, or weekend outing!
            </p>
            <button
              onClick={() => setShowCreateGroup(true)}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md"
            >
              + Create First Group
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {groups.map((group) => {
              const groupBal = groupBalances[group.id] || 0;
              const isOwedInGroup = groupBal > 0.01;
              const owesInGroup = groupBal < -0.01;

              return (
                <Link
                  key={group.id}
                  href={`/groups/${group.id}`}
                  className="group relative overflow-hidden bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 hover:border-emerald-500/60 dark:hover:border-emerald-500/60 rounded-3xl p-4 sm:p-5 transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 flex flex-col justify-between"
                >
                  <div>
                    {/* Header: Emoji & Name */}
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-2xl shadow-xs group-hover:scale-105 transition-transform">
                          {group.emoji}
                        </div>
                        <div>
                          <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors line-clamp-1">
                            {group.name}
                          </h3>
                          <span className="text-[11px] text-slate-500 capitalize">
                            {group.type} • {group.members.length} members
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Member Avatars */}
                    <div className="flex items-center -space-x-2 my-2">
                      {group.members.slice(0, 4).map((member) => (
                        <img
                          key={member.id}
                          src={member.avatar}
                          alt={member.name}
                          className="w-7 h-7 rounded-full object-cover ring-2 ring-white dark:ring-slate-900"
                        />
                      ))}
                      {group.members.length > 4 && (
                        <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-800 text-[10px] font-bold text-slate-600 dark:text-slate-300 flex items-center justify-center ring-2 ring-white dark:ring-slate-900">
                          +{group.members.length - 4}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Footer: User Balance Status */}
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-[11px] text-slate-500">Your balance:</span>
                    <div className="text-right font-black">
                      {isOwedInGroup && (
                        <span className="text-emerald-600 dark:text-emerald-400">
                          +{formatCurrency(groupBal, group.currency)} (owed)
                        </span>
                      )}
                      {owesInGroup && (
                        <span className="text-orange-600 dark:text-orange-400">
                          -{formatCurrency(Math.abs(groupBal), group.currency)} (you owe)
                        </span>
                      )}
                      {!isOwedInGroup && !owesInGroup && (
                        <span className="text-slate-400 font-semibold">Settled</span>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent Activity & Expenses */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-black tracking-tight text-slate-900 dark:text-slate-100">
              Recent Expenses
            </h2>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              {expenses.length}
            </span>
          </div>
          <Link
            href="/activity"
            className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
          >
            <span>Activity Log</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recentExpenses.length === 0 ? (
          <div className="p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl space-y-2">
            <p className="text-xs text-slate-500">No expenses recorded yet.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {recentExpenses.map((exp) => {
              const group = groups.find((g) => g.id === exp.groupId);
              return (
                <ExpenseItem
                  key={exp.id}
                  expense={exp}
                  members={group?.members || []}
                  currency={group?.currency || exp.currency}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Modals */}
      {showAddExpense && (
        <AddExpenseModal onClose={() => setShowAddExpense(false)} />
      )}
      {showCreateGroup && (
        <CreateGroupModal onClose={() => setShowCreateGroup(false)} />
      )}
      {showJoinGroup && (
        <JoinGroupModal onClose={() => setShowJoinGroup(false)} />
      )}
      {showSettleModal && groups[0] && (
        <SettleUpModal
          groupId={groups[0].id}
          onClose={() => setShowSettleModal(false)}
        />
      )}
    </div>
  );
}
