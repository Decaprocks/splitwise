'use client';

import React, { useState } from 'react';
import { Expense, GroupMember } from '@/lib/types';
import { CATEGORIES } from '@/lib/categories';
import { formatCurrency } from '@/lib/currencies';
import { useAuth } from '@/context/AuthContext';
import { useApp } from '@/context/AppContext';
import {
  Receipt,
  Utensils,
  Wine,
  Car,
  Hotel,
  Plane,
  ShoppingBasket,
  Ticket,
  ShoppingBag,
  Zap,
  HandCoins,
  Trash2,
  Calendar,
  MoreVertical,
  CheckCircle2,
} from 'lucide-react';

interface ExpenseItemProps {
  expense: Expense;
  members: GroupMember[];
  currency?: string;
  onOpenDetails?: () => void;
}

const CATEGORY_ICONS: Record<string, any> = {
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

export function ExpenseItem({ expense, members, currency: customCurr, onOpenDetails }: ExpenseItemProps) {
  const { currentUser } = useAuth();
  const { deleteExpense } = useApp();
  const [showOptions, setShowOptions] = useState(false);

  const currency = customCurr || expense.currency || 'INR';
  const categoryInfo = CATEGORIES[expense.category] || CATEGORIES.general;
  const IconComponent = expense.isSettlement
    ? HandCoins
    : CATEGORY_ICONS[expense.category] || Receipt;

  const payer = members.find((m) => m.id === expense.paidBy);
  const isPayerCurrentUser = expense.paidBy === currentUser!.id;

  // Calculate user's share
  const userSplit = expense.splits.find((s) => s.userId === currentUser!.id);
  const userShare = userSplit ? userSplit.amount : 0;

  // Compute what user lent or borrowed
  let userInvolvementText = '';
  let userInvolvementAmount = 0;
  let involvementType: 'lent' | 'borrowed' | 'none' = 'none';

  if (expense.isSettlement && expense.settlementDetails) {
    const isFromMe = expense.settlementDetails.from === currentUser!.id;
    const isToMe = expense.settlementDetails.to === currentUser!.id;
    if (isFromMe) {
      involvementType = 'borrowed';
      userInvolvementText = 'You paid';
      userInvolvementAmount = expense.amount;
    } else if (isToMe) {
      involvementType = 'lent';
      userInvolvementText = 'You received';
      userInvolvementAmount = expense.amount;
    } else {
      userInvolvementText = 'Settlement';
    }
  } else if (isPayerCurrentUser) {
    const lentToOthers = expense.amount - userShare;
    if (lentToOthers > 0) {
      involvementType = 'lent';
      userInvolvementText = 'You lent';
      userInvolvementAmount = lentToOthers;
    } else {
      userInvolvementText = 'You paid for yourself';
      userInvolvementAmount = userShare;
    }
  } else {
    if (userShare > 0) {
      involvementType = 'borrowed';
      userInvolvementText = 'You borrowed';
      userInvolvementAmount = userShare;
    } else {
      userInvolvementText = 'Not involved';
    }
  }

  // Format date
  const dateObj = new Date(expense.date);
  const dateFormatted = dateObj.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="relative group bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700 rounded-2xl p-3.5 sm:p-4 transition shadow-xs">
      <div className="flex items-center justify-between gap-3">
        {/* Left: Category Icon + Title + Payer Info */}
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 shadow-xs ${
              expense.isSettlement
                ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400'
                : `${categoryInfo.bgLight} ${categoryInfo.bgDark}`
            }`}
          >
            <IconComponent className="w-5 h-5" />
          </div>

          <div className="min-w-0">
            <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 truncate flex items-center gap-1.5">
              {expense.title}
              {expense.isSettlement && (
                <span className="px-1.5 py-0.5 text-[9px] font-extrabold bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 rounded uppercase">
                  Settled
                </span>
              )}
            </h4>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5 truncate">
              <span>{dateFormatted}</span>
              <span>•</span>
              <span className="truncate">
                {isPayerCurrentUser
                  ? 'You paid'
                  : `${payer?.name || 'Someone'} paid`}{' '}
                <strong>{formatCurrency(expense.amount, currency)}</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Right: Net User Status & Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="text-right">
            {involvementType === 'lent' && (
              <>
                <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                  {userInvolvementText}
                </div>
                <div className="text-xs sm:text-sm font-black text-emerald-600 dark:text-emerald-400">
                  +{formatCurrency(userInvolvementAmount, currency)}
                </div>
              </>
            )}

            {involvementType === 'borrowed' && (
              <>
                <div className="text-[10px] font-bold text-orange-600 dark:text-orange-400 uppercase tracking-wider">
                  {userInvolvementText}
                </div>
                <div className="text-xs sm:text-sm font-black text-orange-600 dark:text-orange-400">
                  -{formatCurrency(userInvolvementAmount, currency)}
                </div>
              </>
            )}

            {involvementType === 'none' && (
              <>
                <div className="text-[10px] text-slate-400 font-semibold">
                  {userInvolvementText}
                </div>
                <div className="text-xs font-bold text-slate-500">
                  {formatCurrency(expense.amount, currency)}
                </div>
              </>
            )}
          </div>

          {/* Delete action button */}
          <button
            onClick={() => {
              if (confirm(`Delete "${expense.title}"?`)) {
                deleteExpense(expense.id);
              }
            }}
            className="p-1.5 rounded-lg text-slate-300 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 opacity-0 group-hover:opacity-100 transition-opacity"
            title="Delete Expense"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Notes or receipt indicator */}
      {expense.notes && (
        <div className="mt-2 text-[11px] text-slate-500 dark:text-slate-400 italic bg-slate-50 dark:bg-slate-800/50 p-2 rounded-xl border border-slate-100 dark:border-slate-800">
          &ldquo;{expense.notes}&rdquo;
        </div>
      )}
    </div>
  );
}
