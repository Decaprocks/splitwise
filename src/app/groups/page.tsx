'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { formatCurrency } from '@/lib/currencies';
import { CreateGroupModal } from '@/components/modals/CreateGroupModal';
import {
  Users2,
  Plus,
  Search,
  SlidersHorizontal,
  ArrowUpRight,
  TrendingUp,
  TrendingDown,
  Sparkles,
} from 'lucide-react';

export default function GroupsPage() {
  const { groups, expenses, financials, selectedCurrency } = useApp();
  const { currentUser } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const filteredGroups = groups.filter((g) => {
    const matchesSearch = g.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = selectedType === 'all' || g.type === selectedType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-slate-100">
            Groups
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Manage your shared expenses across all trips, flats, and events
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-600/25 active:scale-95 transition"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>Create New Group</span>
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search groups by name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {/* Type Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {['all', 'trip', 'home', 'couple', 'event'].map((t) => (
            <button
              key={t}
              onClick={() => setSelectedType(t)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition shrink-0 ${
                selectedType === t
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Groups Grid */}
      {filteredGroups.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl space-y-3">
          <Users2 className="w-12 h-12 text-slate-400 mx-auto" />
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
            No Groups Found
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {searchQuery ? 'Try another search query' : 'Create your first group to start splitting bills!'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredGroups.map((group) => {
            const groupExpenses = expenses.filter((e) => e.groupId === group.id);
            const totalGroupSpend = groupExpenses.reduce((acc, curr) => acc + curr.amount, 0);
            const groupBal = financials.groupBalances[group.id] || 0;
            const isOwed = groupBal > 0.01;
            const owes = groupBal < -0.01;

            return (
              <Link
                key={group.id}
                href={`/groups/${group.id}`}
                className="group bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 hover:border-emerald-500/60 dark:hover:border-emerald-500/60 rounded-3xl p-5 transition-all duration-200 hover:shadow-lg flex flex-col justify-between"
              >
                <div>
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

                    <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:text-emerald-500 group-hover:bg-emerald-50 dark:group-hover:bg-emerald-950 transition">
                      <ArrowUpRight className="w-4 h-4" />
                    </div>
                  </div>

                  {/* Group Members Preview */}
                  <div className="flex items-center -space-x-2 my-3">
                    {group.members.slice(0, 5).map((member) => (
                      <img
                        key={member.id}
                        src={member.avatar}
                        alt={member.name}
                        className="w-7 h-7 rounded-full object-cover ring-2 ring-white dark:ring-slate-900"
                        title={member.name}
                      />
                    ))}
                    {group.members.length > 5 && (
                      <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-800 text-[10px] font-bold text-slate-600 dark:text-slate-300 flex items-center justify-center ring-2 ring-white dark:ring-slate-900">
                        +{group.members.length - 5}
                      </div>
                    )}
                  </div>

                  {/* Spend Stats */}
                  <div className="grid grid-cols-2 gap-2 my-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-xs">
                    <div>
                      <div className="text-[10px] text-slate-400">Total Group Spend</div>
                      <div className="font-bold text-slate-800 dark:text-slate-200">
                        {formatCurrency(totalGroupSpend, group.currency)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">Total Expenses</div>
                      <div className="font-bold text-slate-800 dark:text-slate-200">
                        {groupExpenses.length} bills
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer Balance */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-slate-500 font-medium">Your position:</span>
                  <div className="font-black text-right">
                    {isOwed && (
                      <span className="text-emerald-600 dark:text-emerald-400">
                        +{formatCurrency(groupBal, group.currency)} (owed to you)
                      </span>
                    )}
                    {owes && (
                      <span className="text-orange-600 dark:text-orange-400">
                        -{formatCurrency(Math.abs(groupBal), group.currency)} (you owe)
                      </span>
                    )}
                    {!isOwed && !owes && (
                      <span className="text-slate-400 font-semibold">Settled Up</span>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {showCreateModal && (
        <CreateGroupModal onClose={() => setShowCreateModal(false)} />
      )}
    </div>
  );
}
