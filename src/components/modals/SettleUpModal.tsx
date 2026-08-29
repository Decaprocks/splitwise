'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { GroupMember } from '@/lib/types';
import { formatCurrency, getCurrencySymbol } from '@/lib/currencies';
import { simplifyDebts, calculatePairwiseDebts } from '@/lib/debt-simplifier';
import confetti from 'canvas-confetti';
import {
  X,
  ArrowRight,
  HandCoins,
  QrCode,
  Smartphone,
  Banknote,
  Building2,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';

interface SettleUpModalProps {
  groupId: string;
  defaultPayerId?: string;
  defaultReceiverId?: string;
  defaultAmount?: number;
  onClose: () => void;
}

export function SettleUpModal({
  groupId,
  defaultPayerId,
  defaultReceiverId,
  defaultAmount = 0,
  onClose,
}: SettleUpModalProps) {
  const { getGroup, getGroupExpenses, recordSettlement, selectedCurrency } = useApp();
  const { currentUser } = useAuth();
  const group = getGroup(groupId);

  const members = group?.members || [];
  const currency = group?.currency || selectedCurrency;

  const [fromId, setFromId] = useState<string>(
    defaultPayerId || (members[0]?.id === currentUser!.id && members[1] ? members[1].id : currentUser!.id)
  );
  const [toId, setToId] = useState<string>(
    defaultReceiverId || (fromId === currentUser!.id && members[1] ? members[1].id : currentUser!.id)
  );
  const [amountStr, setAmountStr] = useState<string>(
    defaultAmount > 0 ? defaultAmount.toString() : ''
  );
  const [hasChangedUsers, setHasChangedUsers] = useState(false);
  const [method, setMethod] = useState<'upi' | 'cash' | 'paypal' | 'bank'>('upi');
  const [notes, setNotes] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const fromMember = members.find((m) => m.id === fromId) || members[0];
  const toMember = members.find((m) => m.id === toId) || members[1];
  const numericAmount = parseFloat(amountStr) || 0;

  // Compute exactly what is owed between these two members right now
  const exactDebt = React.useMemo(() => {
    if (!group || !fromId || !toId) return null;
    const expenses = getGroupExpenses(groupId);
    const debts = group.simplifyDebts
      ? simplifyDebts(group.members, expenses)
      : calculatePairwiseDebts(group.members, expenses);
    
    const forwardDebt = debts.find((d) => d.from.id === fromId && d.to.id === toId);
    if (forwardDebt) return { type: 'owes', amount: forwardDebt.amount };
    
    const backwardDebt = debts.find((d) => d.from.id === toId && d.to.id === fromId);
    if (backwardDebt) return { type: 'is_owed', amount: backwardDebt.amount };

    return { type: 'none', amount: 0 };
  }, [group, fromId, toId, groupId, getGroupExpenses]);

  // Auto-calculate exact owed amount when users change
  React.useEffect(() => {
    if (exactDebt && (hasChangedUsers || !defaultAmount)) {
      if (exactDebt.type === 'owes') {
        setAmountStr(exactDebt.amount.toString());
      } else {
        setAmountStr('');
      }
    }
  }, [exactDebt, hasChangedUsers, defaultAmount]);

  const triggerCelebration = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#10B981', '#06B6D4', '#F59E0B', '#3B82F6'],
      });
    } catch {
      // ignore
    }
  };

  const handleSettle = (e: React.FormEvent) => {
    e.preventDefault();
    if (numericAmount <= 0 || fromId === toId) return;

    recordSettlement({
      groupId,
      fromId,
      toId,
      amount: numericAmount,
      method,
      notes: notes.trim() || undefined,
    });

    triggerCelebration();
    setIsSuccess(true);
    setTimeout(() => {
      onClose();
    }, 1500);
  };

  const paymentMethods = [
    { id: 'upi', name: 'UPI / GPay', icon: Smartphone, desc: 'Google Pay, PhonePe, Paytm' },
    { id: 'cash', name: 'Cash', icon: Banknote, desc: 'Hand-to-hand direct cash' },
    { id: 'bank', name: 'Bank Transfer', icon: Building2, desc: 'IMPS, NEFT, RTGS' },
    { id: 'paypal', name: 'PayPal / Other', icon: HandCoins, desc: 'Online digital wallet' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150 p-0 sm:p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-t-3xl sm:rounded-3xl w-full max-w-md shadow-2xl overflow-hidden animate-in slide-in-from-bottom-6 sm:zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <HandCoins className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
                Settle Up Debt
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Record a direct payment between members
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isSuccess ? (
          <div className="p-8 text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 mx-auto flex items-center justify-center animate-bounce">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h4 className="font-black text-xl text-slate-900 dark:text-slate-100">
              Payment Settled!
            </h4>
            <p className="text-sm text-slate-500">
              {fromMember?.name} paid {formatCurrency(numericAmount, currency)} to {toMember?.name}
            </p>
          </div>
        ) : (
          <form onSubmit={handleSettle} className="p-4 sm:p-5 space-y-4">
            {/* Visual Payer -> Receiver Flow */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
              {/* Payer */}
              <div className="flex flex-col items-center text-center max-w-[120px]">
                <img
                  src={fromMember?.avatar}
                  alt={fromMember?.name}
                  className="w-12 h-12 rounded-full object-cover ring-2 ring-emerald-500 mb-1.5"
                />
                <span className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate w-full">
                  {fromMember?.name}
                </span>
                <span className="text-[10px] text-slate-400">Payer</span>
              </div>

              {/* Arrow */}
              <div className="flex flex-col items-center px-2">
                <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-md">
                  <ArrowRight className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-bold text-emerald-600 mt-1 uppercase">
                  Pays
                </span>
              </div>

              {/* Receiver */}
              <div className="flex flex-col items-center text-center max-w-[120px]">
                <img
                  src={toMember?.avatar}
                  alt={toMember?.name}
                  className="w-12 h-12 rounded-full object-cover ring-2 ring-teal-500 mb-1.5"
                />
                <span className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate w-full">
                  {toMember?.name}
                </span>
                <span className="text-[10px] text-slate-400">Recipient</span>
              </div>
            </div>

            {/* Select Members dropdowns */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">
                  Who paid?
                </label>
                <select
                  value={fromId}
                  onChange={(e) => {
                    setFromId(e.target.value);
                    setHasChangedUsers(true);
                  }}
                  className="w-full px-2.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:ring-1 focus:ring-emerald-500"
                >
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">
                  Who received?
                </label>
                <select
                  value={toId}
                  onChange={(e) => {
                    setToId(e.target.value);
                    setHasChangedUsers(true);
                  }}
                  className="w-full px-2.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:ring-1 focus:ring-emerald-500"
                >
                  {members
                    .filter((m) => m.id !== fromId)
                    .map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            {/* Debt Context Banner */}
            {exactDebt && (
              <div className="px-3 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl text-center">
                {exactDebt.type === 'owes' && (
                  <p className="text-[11px] font-medium text-amber-600 dark:text-amber-400">
                    <span className="font-bold">{fromMember?.name}</span> currently owes <span className="font-bold">{toMember?.name}</span>{' '}
                    <span className="font-black">{formatCurrency(exactDebt.amount, currency)}</span>
                  </p>
                )}
                {exactDebt.type === 'is_owed' && (
                  <p className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                    Actually, <span className="font-bold">{toMember?.name}</span> owes <span className="font-bold">{fromMember?.name}</span>{' '}
                    <span className="font-black">{formatCurrency(exactDebt.amount, currency)}</span>
                  </p>
                )}
                {exactDebt.type === 'none' && (
                  <p className="text-[11px] font-medium text-slate-500">
                    No outstanding debt between <span className="font-bold">{fromMember?.name}</span> and <span className="font-bold">{toMember?.name}</span>
                  </p>
                )}
              </div>
            )}

            {/* Amount input */}
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">
                Settlement Amount ({currency})
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-lg font-black text-emerald-600">
                  {getCurrencySymbol(currency)}
                </span>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  placeholder="0.00"
                  value={amountStr}
                  onChange={(e) => setAmountStr(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 text-xl font-black rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            {/* Payment Method Selector */}
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">
                Payment Mode
              </label>
              <div className="grid grid-cols-2 gap-2">
                {paymentMethods.map((pm) => {
                  const Icon = pm.icon;
                  const isSelected = method === pm.id;
                  return (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setMethod(pm.id as any)}
                      className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 font-bold'
                          : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <Icon className="w-4 h-4 text-emerald-600" />
                      <div>
                        <div className="text-xs">{pm.name}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* UPI ID Quick Pay Note */}
            {method === 'upi' && toMember && (
              <div className="p-3 bg-emerald-50/60 dark:bg-emerald-950/30 rounded-xl border border-emerald-200 dark:border-emerald-900/50 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300">
                  <Smartphone className="w-4 h-4 text-emerald-600" />
                  <span>
                    Receiver UPI: <strong>{toMember.email.split('@')[0]}@okhdfcbank</strong>
                  </span>
                </div>
              </div>
            )}

            {/* Notes */}
            <div>
              <input
                type="text"
                placeholder="Notes / Transaction ID (Optional)"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            {/* Submit */}
            <div className="pt-2 flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={numericAmount <= 0 || fromId === toId}
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold shadow-md shadow-emerald-600/30 flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Record Payment</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
