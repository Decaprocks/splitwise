'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { formatCurrency } from '@/lib/currencies';
import { SettleUpModal } from '@/components/modals/SettleUpModal';
import {
  Users,
  Search,
  Plus,
  HandCoins,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  UserPlus,
  CheckCircle2,
} from 'lucide-react';

export default function FriendsPage() {
  const { currentUser } = useAuth();
  const { financials, groups, selectedCurrency } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [showAddFriend, setShowAddFriend] = useState(false);
  const [friendName, setFriendName] = useState('');
  const [friendEmail, setFriendEmail] = useState('');

  const [settleTarget, setSettleTarget] = useState<{
    groupId: string;
    fromId: string;
    toId: string;
    amount: number;
  } | null>(null);

  if (!currentUser) return null;

  // Derive unique friends from all group members (exclude current user)
  const friendMap = new Map<string, { id: string; name: string; email: string; avatar: string }>();
  groups.forEach((g) => {
    g.members.forEach((m) => {
      if (m.id !== currentUser.id && !friendMap.has(m.id)) {
        friendMap.set(m.id, { id: m.id, name: m.name.replace(' (You)', ''), email: m.email || '', avatar: m.avatar || '' });
      }
    });
  });
  const otherUsers = Array.from(friendMap.values());

  const filteredUsers = otherUsers.filter(
    (u) =>
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreateFriend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!friendName.trim()) return;
    // Note: Adding standalone friends is a UX nicety — they show up when added to a group
    setFriendName('');
    setFriendEmail('');
    setShowAddFriend(false);
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-slate-100">
            Friends & Balances
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Track individual 1-on-1 balances and settle up debts
          </p>
        </div>

        <button
          onClick={() => setShowAddFriend(true)}
          className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-600/25 active:scale-95 transition"
        >
          <UserPlus className="w-4 h-4" />
          <span>Add New Friend</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Search friends by name or email..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 text-xs font-medium rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
      </div>

      {/* Friends List */}
      <div className="space-y-3">
        {filteredUsers.map((friend) => {
          const friendEntry = financials.friendBalances.find((f) => f.member.id === friend.id);
          const net = friendEntry ? friendEntry.net : 0;
          const isOwed = net > 0.01;
          const owes = net < -0.01;

          // Find first shared group
          const sharedGroup = groups.find(
            (g) => g.members.some((m) => m.id === friend.id) && g.members.some((m) => m.id === currentUser.id)
          );

          return (
            <div
              key={friend.id}
              className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-xs flex items-center justify-between gap-4 hover:border-slate-300 dark:hover:border-slate-700 transition"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <img
                  src={friend.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(friend.name)}`}
                  alt={friend.name}
                  className="w-12 h-12 rounded-full object-cover ring-2 ring-emerald-500/20 shrink-0"
                />
                <div className="min-w-0">
                  <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 truncate">
                    {friend.name}
                  </h3>
                  <p className="text-xs text-slate-500 truncate">{friend.email}</p>

                </div>
              </div>

              {/* Balance & Settle Action */}
              <div className="flex items-center gap-3 shrink-0">
                <div className="text-right">
                  {isOwed && (
                    <>
                      <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                        Owes you
                      </div>
                      <div className="text-sm font-black text-emerald-600 dark:text-emerald-400">
                        +{formatCurrency(net, selectedCurrency)}
                      </div>
                    </>
                  )}
                  {owes && (
                    <>
                      <div className="text-[10px] font-bold text-orange-600 dark:text-orange-400 uppercase tracking-wider">
                        You owe
                      </div>
                      <div className="text-sm font-black text-orange-600 dark:text-orange-400">
                        -{formatCurrency(Math.abs(net), selectedCurrency)}
                      </div>
                    </>
                  )}
                  {!isOwed && !owes && (
                    <div className="text-xs font-bold text-slate-400">Settled (0.00)</div>
                  )}
                </div>

                {(isOwed || owes) && sharedGroup && (
                  <button
                    onClick={() =>
                      setSettleTarget({
                        groupId: sharedGroup.id,
                        fromId: owes ? currentUser!.id : friend.id,
                        toId: owes ? friend.id : currentUser!.id,
                        amount: Math.abs(net),
                      })
                    }
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-xs active:scale-95 transition flex items-center gap-1"
                  >
                    <HandCoins className="w-3.5 h-3.5" />
                    <span>Settle</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Friend Modal */}
      {showAddFriend && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-sm shadow-2xl p-5 space-y-4">
            <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">
              Add New Friend
            </h3>
            <form onSubmit={handleCreateFriend} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Full Name (e.g. John)"
                value={friendName}
                onChange={(e) => setFriendName(e.target.value)}
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-1 focus:ring-emerald-500"
              />
              <input
                type="email"
                placeholder="Gmail (optional)"
                value={friendEmail}
                onChange={(e) => setFriendEmail(e.target.value)}
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-1 focus:ring-emerald-500"
              />
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddFriend(false)}
                  className="flex-1 py-2 text-xs font-bold border border-slate-200 dark:border-slate-700 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 text-xs font-bold bg-emerald-600 text-white rounded-xl hover:bg-emerald-500"
                >
                  Add Friend
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Settle Up Modal */}
      {settleTarget && (
        <SettleUpModal
          groupId={settleTarget.groupId}
          defaultPayerId={settleTarget.fromId}
          defaultReceiverId={settleTarget.toId}
          defaultAmount={settleTarget.amount}
          onClose={() => setSettleTarget(null)}
        />
      )}
    </div>
  );
}
