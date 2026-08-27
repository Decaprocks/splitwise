'use client';

import React, { useState } from 'react';
import { Group, Expense, DebtItem } from '@/lib/types';
import { simplifyDebts, calculatePairwiseDebts, calculateMemberBalances } from '@/lib/debt-simplifier';
import { formatCurrency } from '@/lib/currencies';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import {
  ArrowRight,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  HandCoins,
  CheckCircle2,
  HelpCircle,
  TrendingUp,
  TrendingDown,
} from 'lucide-react';
import { SettleUpModal } from '../modals/SettleUpModal';

interface DebtGraphProps {
  group: Group;
  expenses: Expense[];
}

export function DebtGraph({ group, expenses }: DebtGraphProps) {
  const { toggleGroupSimplifyDebts } = useApp();
  const { currentUser } = useAuth();

  const [settleTarget, setSettleTarget] = useState<{
    fromId: string;
    toId: string;
    amount: number;
  } | null>(null);

  const balances = calculateMemberBalances(group.members, expenses);
  const debts = group.simplifyDebts
    ? simplifyDebts(group.members, expenses)
    : calculatePairwiseDebts(group.members, expenses);

  const currency = group.currency;

  return (
    <div className="space-y-5">
      {/* Simplify Debts Banner & Toggle */}
      <div className="flex items-center justify-between p-3.5 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-transparent border border-emerald-500/20">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center shadow-xs">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
              Simplify Group Debts
              <span className="text-[10px] bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-extrabold px-1.5 py-0.5 rounded">
                Algorithm Active
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Minimizes transactions needed to settle all accounts
            </p>
          </div>
        </div>

        <button
          onClick={() => toggleGroupSimplifyDebts(group.id)}
          className="flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:opacity-80 transition"
        >
          {group.simplifyDebts ? (
            <ToggleRight className="w-8 h-8 text-emerald-500 fill-emerald-500" />
          ) : (
            <ToggleLeft className="w-8 h-8 text-slate-400" />
          )}
        </button>
      </div>

      {/* Suggested Settlements List */}
      <div>
        <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2.5 flex items-center justify-between">
          <span>Suggested Settlements ({debts.length})</span>
          <span className="text-[10px] text-slate-400 font-normal">
            {debts.length === 0 ? 'All settled up! 🎉' : 'Click "Settle" to record payment'}
          </span>
        </h4>

        {debts.length === 0 ? (
          <div className="p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-2">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
            <h5 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              Everyone is all settled up!
            </h5>
            <p className="text-xs text-slate-500">
              No outstanding balances in this group. Add a new expense anytime.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {debts.map((debt, idx) => {
              const isPayerMe = debt.from.id === currentUser!.id;
              const isReceiverMe = debt.to.id === currentUser!.id;

              return (
                <div
                  key={idx}
                  className={`p-3.5 rounded-2xl border transition flex items-center justify-between gap-3 ${
                    isPayerMe || isReceiverMe
                      ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800/60 shadow-xs'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={debt.from.avatar}
                      alt={debt.from.name}
                      className="w-9 h-9 rounded-full object-cover ring-2 ring-orange-400 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                        {debt.from.name} {isPayerMe ? '(You)' : ''}
                      </div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-1">
                        <span>owes</span>
                        <strong className="text-slate-800 dark:text-slate-200 truncate">
                          {debt.to.name} {isReceiverMe ? '(You)' : ''}
                        </strong>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-right">
                      <div className="text-xs sm:text-sm font-black text-slate-900 dark:text-slate-100">
                        {formatCurrency(debt.amount, currency)}
                      </div>
                      <span className="text-[9px] text-slate-400">Direct</span>
                    </div>

                    <button
                      onClick={() =>
                        setSettleTarget({
                          fromId: debt.from.id,
                          toId: debt.to.id,
                          amount: debt.amount,
                        })
                      }
                      className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white text-xs font-bold rounded-xl shadow-xs transition flex items-center gap-1"
                    >
                      <HandCoins className="w-3.5 h-3.5" />
                      <span>Settle</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Member Balances Breakdown Table */}
      <div className="pt-2">
        <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2.5">
          Member Net Positions
        </h4>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
          {balances.map((b) => {
            const isMe = b.member.id === currentUser!.id;
            const isPositive = b.netBalance > 0.01;
            const isNegative = b.netBalance < -0.01;

            return (
              <div
                key={b.member.id}
                className="p-3 sm:p-3.5 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={b.member.avatar}
                    alt={b.member.name}
                    className="w-8 h-8 rounded-full object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                      {b.member.name} {isMe ? '(You)' : ''}
                    </div>
                    <div className="text-[10px] text-slate-400 flex gap-2">
                      <span>Paid: {formatCurrency(b.totalPaid, currency)}</span>
                      <span>•</span>
                      <span>Share: {formatCurrency(b.totalShare, currency)}</span>
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  {isPositive && (
                    <div className="text-xs sm:text-sm font-black text-emerald-600 dark:text-emerald-400">
                      +{formatCurrency(b.netBalance, currency)}
                    </div>
                  )}
                  {isNegative && (
                    <div className="text-xs sm:text-sm font-black text-orange-600 dark:text-orange-400">
                      -{formatCurrency(Math.abs(b.netBalance), currency)}
                    </div>
                  )}
                  {!isPositive && !isNegative && (
                    <div className="text-xs font-bold text-slate-400">Settled (0.00)</div>
                  )}
                  <div className="text-[9px] text-slate-400">
                    {isPositive ? 'gets back' : isNegative ? 'owes total' : 'even'}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Settle Up Modal */}
      {settleTarget && (
        <SettleUpModal
          groupId={group.id}
          defaultPayerId={settleTarget.fromId}
          defaultReceiverId={settleTarget.toId}
          defaultAmount={settleTarget.amount}
          onClose={() => setSettleTarget(null)}
        />
      )}
    </div>
  );
}
