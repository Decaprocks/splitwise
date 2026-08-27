'use client';

import React from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { formatCurrency } from '@/lib/currencies';
import {
  History,
  Receipt,
  HandCoins,
  Users2,
  UserPlus,
  Clock,
  Sparkles,
} from 'lucide-react';

export default function ActivityPage() {
  const { activities, selectedCurrency } = useApp();
  const { currentUser } = useAuth();

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'expense_added':
      case 'expense_updated':
        return Receipt;
      case 'settlement_recorded':
        return HandCoins;
      case 'group_created':
        return Users2;
      case 'member_added':
        return UserPlus;
      default:
        return Sparkles;
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'settlement_recorded':
        return 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400';
      case 'expense_added':
        return 'bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400';
      case 'group_created':
        return 'bg-purple-100 text-purple-600 dark:bg-purple-950 dark:text-purple-400';
      default:
        return 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400';
    }
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-slate-100">
          Activity Log
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Real-time timeline of expenses, settlements, and group changes
        </p>
      </div>

      {/* Activity Timeline */}
      {activities.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl space-y-3">
          <History className="w-12 h-12 text-slate-400 mx-auto" />
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
            No Activity Yet
          </h3>
          <p className="text-xs text-slate-500">
            Your expense additions, updates, and debt settlements will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {activities.map((act) => {
            const Icon = getActivityIcon(act.type);
            const colorClasses = getActivityColor(act.type);
            const isMe = act.userId === currentUser!.id;

            const timeAgo = formatTimeAgo(act.createdAt);

            return (
              <div
                key={act.id}
                className="p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-xs flex items-center justify-between gap-3 hover:border-slate-300 dark:hover:border-slate-700 transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${colorClasses}`}>
                    <Icon className="w-5 h-5" />
                  </div>

                  <div className="min-w-0">
                    <div className="text-xs text-slate-900 dark:text-slate-100 font-medium">
                      <strong className="font-bold text-slate-900 dark:text-white">
                        {isMe ? 'You' : act.userName}
                      </strong>{' '}
                      {act.description}
                    </div>

                    <div className="text-[10px] text-slate-400 flex items-center gap-2 mt-0.5">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {timeAgo}
                      </span>
                      {act.groupName && (
                        <>
                          <span>•</span>
                          <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                            {act.groupName}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {act.amount && (
                  <div className="text-xs sm:text-sm font-black text-slate-800 dark:text-slate-200 shrink-0 text-right">
                    {formatCurrency(act.amount, act.currency || selectedCurrency)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function formatTimeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
