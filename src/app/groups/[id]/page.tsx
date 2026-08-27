'use client';

import React, { useState, use } from 'react';
import Link from 'next/link';
import { notFound, useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { formatCurrency } from '@/lib/currencies';
import { calculateMemberBalances } from '@/lib/debt-simplifier';
import { ExpenseItem } from '@/components/expenses/ExpenseItem';
import { DebtGraph } from '@/components/groups/DebtGraph';
import { SpendingCharts } from '@/components/analytics/SpendingCharts';
import { AddExpenseModal } from '@/components/modals/AddExpenseModal';
import { SettleUpModal } from '@/components/modals/SettleUpModal';
import { AddMemberModal } from '@/components/modals/AddMemberModal';
import { InviteLinkModal } from '@/components/modals/InviteLinkModal';
import {
  ArrowLeft,
  Plus,
  HandCoins,
  UserPlus,
  Share2,
  Download,
  Settings,
  Receipt,
  Scale,
  BarChart3,
  Users2,
  Trash2,
  Sparkles,
} from 'lucide-react';

export default function GroupDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const router = useRouter();
  const { getGroup, getGroupExpenses, deleteGroup } = useApp();
  const { currentUser } = useAuth();

  const group = getGroup(resolvedParams.id);
  const expenses = getGroupExpenses(resolvedParams.id);

  const [activeTab, setActiveTab] = useState<'expenses' | 'balances' | 'analytics' | 'members'>('expenses');
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showSettleModal, setShowSettleModal] = useState(false);
  const [showAddMember, setShowAddMember] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);

  if (!group) {
    return (
      <div className="p-12 text-center space-y-4">
        <h2 className="text-xl font-bold">Group Not Found</h2>
        <p className="text-xs text-slate-500">The group you requested does not exist.</p>
        <Link href="/groups" className="inline-block px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold">
          Back to Groups
        </Link>
      </div>
    );
  }

  const memberBalances = calculateMemberBalances(group.members, expenses);
  const userBalance = memberBalances.find((b) => b.member.id === currentUser!.id);
  const userNet = userBalance ? userBalance.netBalance : 0;
  const isUserOwed = userNet > 0.01;
  const doesUserOwe = userNet < -0.01;

  const totalGroupSpend = expenses
    .filter((e) => !e.isSettlement)
    .reduce((acc, curr) => acc + curr.amount, 0);

  // CSV Export
  const handleExportCSV = () => {
    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += 'Date,Title,Category,Amount,Currency,Paid By,Notes\n';
    expenses.forEach((e) => {
      const payer = group.members.find((m) => m.id === e.paidBy)?.name || e.paidBy;
      const cleanTitle = `"${e.title.replace(/"/g, '""')}"`;
      const cleanNotes = `"${(e.notes || '').replace(/"/g, '""')}"`;
      csvContent += `${e.date.split('T')[0]},${cleanTitle},${e.category},${e.amount},${e.currency},${payer},${cleanNotes}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${group.name.replace(/\s+/g, '_')}_expenses.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Back Button */}
      <div className="flex items-center justify-between">
        <Link
          href="/groups"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to all groups</span>
        </Link>

        {/* Group Actions: Invite & Export & Delete */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setShowInviteModal(true)}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-emerald-600 text-xs font-bold flex items-center gap-1 shadow-xs"
            title="Invite via QR / Link"
          >
            <Share2 className="w-4 h-4" />
            <span className="hidden sm:inline">Invite</span>
          </button>
          <button
            onClick={handleExportCSV}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-emerald-600 text-xs font-bold flex items-center gap-1 shadow-xs"
            title="Download CSV Report"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>
          <button
            onClick={() => {
              if (confirm(`Delete the group "${group.name}" and all its expenses?`)) {
                deleteGroup(group.id);
                router.push('/groups');
              }
            }}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-400 hover:text-rose-500 text-xs shadow-xs"
            title="Delete Group"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Group Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 text-white p-5 sm:p-7 shadow-xl border border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          {/* Group Identity */}
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-3xl bg-slate-800/90 border border-slate-700 flex items-center justify-center text-3xl shadow-lg shrink-0">
              {group.emoji}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-md">
                  {group.type}
                </span>
                <span className="text-xs text-slate-400">
                  {group.members.length} members
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight mt-1 text-white">
                {group.name}
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">
                Total spend: <strong className="text-white">{formatCurrency(totalGroupSpend, group.currency)}</strong>
              </p>
            </div>
          </div>

          {/* User Net Position in Group */}
          <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 sm:text-right shrink-0">
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Your Position
            </div>
            <div className="text-2xl font-black mt-0.5">
              {isUserOwed && (
                <span className="text-emerald-400">
                  +{formatCurrency(userNet, group.currency)}
                </span>
              )}
              {doesUserOwe && (
                <span className="text-orange-400">
                  -{formatCurrency(Math.abs(userNet), group.currency)}
                </span>
              )}
              {!isUserOwed && !doesUserOwe && (
                <span className="text-slate-300">Settled (0.00)</span>
              )}
            </div>
            <div className="text-[11px] text-slate-400 font-medium">
              {isUserOwed
                ? 'you are owed in this group'
                : doesUserOwe
                ? 'you owe in this group'
                : 'you are all even'}
            </div>
          </div>
        </div>

        {/* Quick Action Buttons within Banner */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 pt-5 border-t border-slate-800 mt-5">
          <button
            onClick={() => setShowAddExpense(true)}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black shadow-lg shadow-emerald-500/25 active:scale-95 transition"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Add Expense</span>
          </button>
          <button
            onClick={() => setShowSettleModal(true)}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-emerald-400 text-xs font-bold border border-slate-700 active:scale-95 transition"
          >
            <HandCoins className="w-4 h-4" />
            <span>Settle Up</span>
          </button>
          <button
            onClick={() => setShowAddMember(true)}
            className="flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-slate-800/60 hover:bg-slate-700 text-white text-xs font-bold border border-slate-700 active:scale-95 transition"
          >
            <UserPlus className="w-4 h-4" />
            <span className="hidden sm:inline">Add Member</span>
          </button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-1 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('expenses')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition ${
            activeTab === 'expenses'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Receipt className="w-4 h-4" />
          <span>Expenses ({expenses.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('balances')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition ${
            activeTab === 'balances'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Scale className="w-4 h-4" />
          <span>Balances & Simplify Debts</span>
        </button>

        <button
          onClick={() => setActiveTab('analytics')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition ${
            activeTab === 'analytics'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Analytics</span>
        </button>

        <button
          onClick={() => setActiveTab('members')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition ${
            activeTab === 'members'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Users2 className="w-4 h-4" />
          <span>Members ({group.members.length})</span>
        </button>
      </div>

      {/* Tab Content */}
      <div className="pt-1">
        {/* Tab 1: Expenses List */}
        {activeTab === 'expenses' && (
          <div className="space-y-3">
            {expenses.length === 0 ? (
              <div className="p-12 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl space-y-3">
                <Receipt className="w-12 h-12 text-slate-400 mx-auto" />
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                  No Expenses Added Yet
                </h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Split your first bill, dinner, ticket, or hotel booking in this group.
                </p>
                <button
                  onClick={() => setShowAddExpense(true)}
                  className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold shadow-md hover:bg-emerald-500"
                >
                  + Add Group Expense
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {expenses.map((expense) => (
                  <ExpenseItem
                    key={expense.id}
                    expense={expense}
                    members={group.members}
                    currency={group.currency}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Balances & Debt Simplification */}
        {activeTab === 'balances' && (
          <DebtGraph group={group} expenses={expenses} />
        )}

        {/* Tab 3: Analytics */}
        {activeTab === 'analytics' && (
          <SpendingCharts
            expenses={expenses}
            members={group.members}
            currency={group.currency}
          />
        )}

        {/* Tab 4: Members List */}
        {activeTab === 'members' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Group Members ({group.members.length})
              </span>
              <button
                onClick={() => setShowAddMember(true)}
                className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Member</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {memberBalances.map((item) => {
                const isMe = item.member.id === currentUser!.id;
                const isPositive = item.netBalance > 0.01;
                const isNegative = item.netBalance < -0.01;

                return (
                  <div
                    key={item.member.id}
                    className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-xs flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={item.member.avatar}
                        alt={item.member.name}
                        className="w-11 h-11 rounded-full object-cover ring-2 ring-emerald-500/30 shrink-0"
                      />
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                          {item.member.name} {isMe ? '(You)' : ''}
                        </h4>
                        <p className="text-[10px] text-slate-500 truncate">
                          {item.member.email}
                        </p>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          Paid: {formatCurrency(item.totalPaid, group.currency)}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      {isPositive && (
                        <div className="text-xs font-black text-emerald-600 dark:text-emerald-400">
                          +{formatCurrency(item.netBalance, group.currency)}
                        </div>
                      )}
                      {isNegative && (
                        <div className="text-xs font-black text-orange-600 dark:text-orange-400">
                          -{formatCurrency(Math.abs(item.netBalance), group.currency)}
                        </div>
                      )}
                      {!isPositive && !isNegative && (
                        <div className="text-xs font-bold text-slate-400">Settled (0.00)</div>
                      )}
                      <div className="text-[9px] text-slate-400">
                        {isPositive ? 'gets back' : isNegative ? 'owes' : 'even'}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      {showAddExpense && (
        <AddExpenseModal
          groupId={group.id}
          onClose={() => setShowAddExpense(false)}
        />
      )}
      {showSettleModal && (
        <SettleUpModal
          groupId={group.id}
          onClose={() => setShowSettleModal(false)}
        />
      )}
      {showAddMember && (
        <AddMemberModal
          groupId={group.id}
          onClose={() => setShowAddMember(false)}
        />
      )}
      {showInviteModal && (
        <InviteLinkModal
          groupId={group.id}
          onClose={() => setShowInviteModal(false)}
        />
      )}
    </div>
  );
}
