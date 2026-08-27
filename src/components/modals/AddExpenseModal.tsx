'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { CATEGORIES } from '@/lib/categories';
import { ExpenseCategory, SplitType, SplitDetail, GroupMember } from '@/lib/types';
import { formatCurrency, getCurrencySymbol } from '@/lib/currencies';
import {
  X,
  Plus,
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
  Calendar,
  Users,
  Check,
  Percent,
  Sliders,
  AlertCircle,
  FileText,
} from 'lucide-react';

interface AddExpenseModalProps {
  groupId?: string;
  onClose: () => void;
}

export function AddExpenseModal({ groupId: defaultGroupId, onClose }: AddExpenseModalProps) {
  const { groups, addExpense, selectedCurrency } = useApp();
  const { currentUser } = useAuth();

  const [selectedGroupId, setSelectedGroupId] = useState<string>(
    defaultGroupId || (groups[0] ? groups[0].id : '')
  );
  const activeGroup = groups.find((g) => g.id === selectedGroupId) || groups[0];

  const [title, setTitle] = useState('');
  const [amountStr, setAmountStr] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('food');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [paidBy, setPaidBy] = useState<string>(currentUser!.id);
  const [splitType, setSplitType] = useState<SplitType>('equal');
  const [notes, setNotes] = useState('');

  // Selected members for split (default: all group members)
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);
  // Exact amounts map
  const [exactAmounts, setExactAmounts] = useState<Record<string, string>>({});
  // Percentages map
  const [percentages, setPercentages] = useState<Record<string, string>>({});
  // Shares map
  const [shares, setShares] = useState<Record<string, string>>({});

  useEffect(() => {
    if (activeGroup) {
      const memberIds = activeGroup.members.map((m) => m.id);
      setSelectedMemberIds(memberIds);

      // Initialize shares to 1
      const initialShares: Record<string, string> = {};
      memberIds.forEach((id) => (initialShares[id] = '1'));
      setShares(initialShares);

      // Default paidBy to current user if in group, else first member
      const hasUser = memberIds.includes(currentUser!.id);
      setPaidBy(hasUser ? currentUser!.id : memberIds[0] || '');
    }
  }, [selectedGroupId, activeGroup, currentUser!.id]);

  const numericAmount = parseFloat(amountStr) || 0;
  const currency = activeGroup?.currency || selectedCurrency;

  // Toggle member inclusion in equal split
  const toggleMemberInEqual = (memberId: string) => {
    if (selectedMemberIds.includes(memberId)) {
      if (selectedMemberIds.length > 1) {
        setSelectedMemberIds(selectedMemberIds.filter((id) => id !== memberId));
      }
    } else {
      setSelectedMemberIds([...selectedMemberIds, memberId]);
    }
  };

  // Validation
  let splitValidation = { isValid: true, error: '', splits: [] as SplitDetail[] };

  if (activeGroup && numericAmount > 0) {
    if (splitType === 'equal') {
      const count = selectedMemberIds.length;
      if (count === 0) {
        splitValidation = { isValid: false, error: 'Select at least 1 person to split with', splits: [] };
      } else {
        const perPerson = Math.round((numericAmount / count) * 100) / 100;
        let remainder = Math.round((numericAmount - perPerson * count) * 100) / 100;

        const calculatedSplits: SplitDetail[] = activeGroup.members.map((m) => {
          if (selectedMemberIds.includes(m.id)) {
            let splitAmt = perPerson;
            if (remainder !== 0) {
              splitAmt = Math.round((splitAmt + remainder) * 100) / 100;
              remainder = 0;
            }
            return { userId: m.id, amount: splitAmt };
          }
          return { userId: m.id, amount: 0 };
        });
        splitValidation = { isValid: true, error: '', splits: calculatedSplits };
      }
    } else if (splitType === 'exact') {
      let sum = 0;
      const calculatedSplits: SplitDetail[] = activeGroup.members.map((m) => {
        const amt = parseFloat(exactAmounts[m.id] || '0') || 0;
        sum += amt;
        return { userId: m.id, amount: amt };
      });
      const diff = Math.round((numericAmount - sum) * 100) / 100;
      if (Math.abs(diff) > 0.05) {
        splitValidation = {
          isValid: false,
          error: `Exact split sums to ${formatCurrency(sum, currency)}. Diff: ${formatCurrency(diff, currency)}`,
          splits: calculatedSplits,
        };
      } else {
        splitValidation = { isValid: true, error: '', splits: calculatedSplits };
      }
    } else if (splitType === 'percentage') {
      let pctSum = 0;
      const calculatedSplits: SplitDetail[] = activeGroup.members.map((m) => {
        const pct = parseFloat(percentages[m.id] || '0') || 0;
        pctSum += pct;
        const splitAmt = Math.round(((numericAmount * pct) / 100) * 100) / 100;
        return { userId: m.id, amount: splitAmt, percentage: pct };
      });
      const diff = Math.round((100 - pctSum) * 100) / 100;
      if (Math.abs(diff) > 0.1) {
        splitValidation = {
          isValid: false,
          error: `Percentages sum to ${pctSum}%. Must equal 100% (Diff: ${diff}%)`,
          splits: calculatedSplits,
        };
      } else {
        splitValidation = { isValid: true, error: '', splits: calculatedSplits };
      }
    } else if (splitType === 'shares') {
      let totalShares = 0;
      activeGroup.members.forEach((m) => {
        const s = parseFloat(shares[m.id] || '0') || 0;
        totalShares += s;
      });

      if (totalShares <= 0) {
        splitValidation = { isValid: false, error: 'Total shares must be greater than 0', splits: [] };
      } else {
        const calculatedSplits: SplitDetail[] = activeGroup.members.map((m) => {
          const s = parseFloat(shares[m.id] || '0') || 0;
          const splitAmt = Math.round(((numericAmount * s) / totalShares) * 100) / 100;
          return { userId: m.id, amount: splitAmt, shares: s };
        });
        splitValidation = { isValid: true, error: '', splits: calculatedSplits };
      }
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || numericAmount <= 0) return;
    if (!splitValidation.isValid) return;
    if (!activeGroup) return;

    addExpense({
      groupId: selectedGroupId,
      title: title.trim(),
      amount: numericAmount,
      currency,
      category,
      date,
      paidBy,
      splitType,
      splits: splitValidation.splits,
      notes: notes.trim() || undefined,
    });

    onClose();
  };

  const categoryIcons: Record<ExpenseCategory, any> = {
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

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-t-3xl sm:rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden max-h-[92vh] flex flex-col animate-in slide-in-from-bottom-6 sm:zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-sm">
              <Plus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
                Add an Expense
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Split bills effortlessly with your group
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-5 space-y-4 sm:space-y-5 overflow-y-auto flex-1">
          {/* Group Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Select Group
            </label>
            <select
              value={selectedGroupId}
              onChange={(e) => setSelectedGroupId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm font-semibold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.emoji} {g.name} ({g.members.length} members)
                </option>
              ))}
            </select>
          </div>

          {/* Amount & Title Input (Big Splitwise Style) */}
          <div className="space-y-3 p-4 rounded-2xl bg-gradient-to-br from-slate-50 to-emerald-50/30 dark:from-slate-800/60 dark:to-emerald-950/20 border border-slate-200/80 dark:border-slate-700/80">
            <div>
              <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                Description / Title
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Seafood Dinner, Uber to Airport"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-sm font-semibold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                Total Amount ({currency})
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-lg font-black text-emerald-600 dark:text-emerald-400">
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
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xl font-black tracking-tight focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Category Selector Chips */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
              Category
            </label>
            <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
              {Object.values(CATEGORIES).map((cat) => {
                const IconComponent = categoryIcons[cat.id] || Receipt;
                const isSelected = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`flex flex-col items-center justify-center p-2 rounded-xl border text-center transition-all ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold shadow-sm scale-102'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                    }`}
                  >
                    <IconComponent className="w-4 h-4 mb-1" style={{ color: isSelected ? undefined : cat.color }} />
                    <span className="text-[10px] truncate max-w-[54px]">{cat.name.split(' ')[0]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Paid By & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Paid By
              </label>
              <select
                value={paidBy}
                onChange={(e) => setPaidBy(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs font-semibold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              >
                {activeGroup?.members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} {m.id === currentUser!.id ? '(You)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Date
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs font-semibold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Split Mode Selector */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 bg-slate-50/50 dark:bg-slate-800/30 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Split Method
              </span>
              <div className="flex bg-slate-200 dark:bg-slate-700 p-0.5 rounded-lg text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setSplitType('equal')}
                  className={`px-2.5 py-1 rounded-md transition ${
                    splitType === 'equal'
                      ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  = Equal
                </button>
                <button
                  type="button"
                  onClick={() => setSplitType('exact')}
                  className={`px-2.5 py-1 rounded-md transition ${
                    splitType === 'exact'
                      ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  ₹ Exact
                </button>
                <button
                  type="button"
                  onClick={() => setSplitType('percentage')}
                  className={`px-2.5 py-1 rounded-md transition ${
                    splitType === 'percentage'
                      ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  % Pct
                </button>
                <button
                  type="button"
                  onClick={() => setSplitType('shares')}
                  className={`px-2.5 py-1 rounded-md transition ${
                    splitType === 'shares'
                      ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Shares
                </button>
              </div>
            </div>

            {/* Split Type: EQUAL */}
            {splitType === 'equal' && (
              <div className="space-y-1.5 pt-1">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Select who is included in the split ({selectedMemberIds.length} included):
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {activeGroup?.members.map((m) => {
                    const isSelected = selectedMemberIds.includes(m.id);
                    const shareAmt =
                      isSelected && selectedMemberIds.length > 0 && numericAmount > 0
                        ? formatCurrency(numericAmount / selectedMemberIds.length, currency)
                        : formatCurrency(0, currency);

                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => toggleMemberInEqual(m.id)}
                        className={`flex items-center justify-between p-2 rounded-xl border text-left transition ${
                          isSelected
                            ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/40'
                            : 'border-slate-200 dark:border-slate-800 opacity-60'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-bold ${
                              isSelected ? 'bg-emerald-600 text-white' : 'border border-slate-300 dark:border-slate-600'
                            }`}
                          >
                            {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </div>
                          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[90px]">
                            {m.name}
                          </span>
                        </div>
                        <span className="text-xs font-bold text-slate-600 dark:text-slate-300">{shareAmt}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Split Type: EXACT */}
            {splitType === 'exact' && (
              <div className="space-y-2 pt-1">
                <p className="text-[11px] text-slate-500">Specify exact amount for each member:</p>
                {activeGroup?.members.map((m) => (
                  <div key={m.id} className="flex items-center justify-between gap-3 bg-white dark:bg-slate-900 p-2 rounded-xl border border-slate-200 dark:border-slate-800">
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">{m.name}</span>
                    <div className="relative w-32">
                      <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                        {getCurrencySymbol(currency)}
                      </span>
                      <input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        value={exactAmounts[m.id] || ''}
                        onChange={(e) => setExactAmounts({ ...exactAmounts, [m.id]: e.target.value })}
                        className="w-full pl-6 pr-2 py-1 text-xs font-bold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-right focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Split Type: PERCENTAGE */}
            {splitType === 'percentage' && (
              <div className="space-y-2 pt-1">
                <p className="text-[11px] text-slate-500">Specify percentage for each member (Must equal 100%):</p>
                {activeGroup?.members.map((m) => (
                  <div key={m.id} className="flex items-center justify-between gap-3 bg-white dark:bg-slate-900 p-2 rounded-xl border border-slate-200 dark:border-slate-800">
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">{m.name}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-slate-400 font-medium">
                        {formatCurrency((numericAmount * (parseFloat(percentages[m.id] || '0') || 0)) / 100, currency)}
                      </span>
                      <div className="relative w-24">
                        <input
                          type="number"
                          step="1"
                          placeholder="0"
                          value={percentages[m.id] || ''}
                          onChange={(e) => setPercentages({ ...percentages, [m.id]: e.target.value })}
                          className="w-full pl-2 pr-6 py-1 text-xs font-bold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-right focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-slate-400">%</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Split Type: SHARES */}
            {splitType === 'shares' && (
              <div className="space-y-2 pt-1">
                <p className="text-[11px] text-slate-500">Specify ratio shares (e.g. 1 share vs 2 shares):</p>
                {activeGroup?.members.map((m) => (
                  <div key={m.id} className="flex items-center justify-between gap-3 bg-white dark:bg-slate-900 p-2 rounded-xl border border-slate-200 dark:border-slate-800">
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">{m.name}</span>
                    <div className="relative w-24">
                      <input
                        type="number"
                        step="1"
                        min="0"
                        placeholder="1"
                        value={shares[m.id] || '1'}
                        onChange={(e) => setShares({ ...shares, [m.id]: e.target.value })}
                        className="w-full px-2 py-1 text-xs font-bold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-right focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Error badge */}
            {!splitValidation.isValid && (
              <div className="flex items-center gap-1.5 p-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{splitValidation.error}</span>
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
              Notes (Optional)
            </label>
            <textarea
              rows={2}
              placeholder="Add details, item breakdown, or notes..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          {/* Submit Actions */}
          <div className="pt-2 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 font-bold text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!title.trim() || numericAmount <= 0 || !splitValidation.isValid}
              className="flex-1 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-sm shadow-lg shadow-emerald-600/30 transition-all flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Save Expense</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
