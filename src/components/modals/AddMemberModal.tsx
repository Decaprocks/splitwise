'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { GroupMember } from '@/lib/types';
import { X, UserPlus, Mail, Sparkles, Check } from 'lucide-react';

interface AddMemberModalProps {
  groupId: string;
  onClose: () => void;
}

export function AddMemberModal({ groupId, onClose }: AddMemberModalProps) {
  const { getGroup, addMemberToGroup } = useApp();
  const { allUsers } = useAuth();
  const group = getGroup(groupId);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [copied, setCopied] = useState(false);

  const existingMemberIds = group?.members.map((m) => m.id) || [];
  const availableFriends = allUsers.filter((u) => !existingMemberIds.includes(u.id));

  const handleAddFriend = (user: (typeof allUsers)[0]) => {
    const member: GroupMember = {
      id: user.id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      color: '#3B82F6',
    };
    addMemberToGroup(groupId, member);
    onClose();
  };

  const handleCreateNewMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const colors = ['#10B981', '#3B82F6', '#EC4899', '#8B5CF6', '#F59E0B', '#06B6D4'];
    const color = colors[Math.floor(Math.random() * colors.length)];
    const id = `member_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const finalEmail = email.trim() || `${name.toLowerCase().replace(/\s+/g, '')}@gmail.com`;

    const newMember: GroupMember = {
      id,
      name: name.trim(),
      email: finalEmail,
      avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name.trim())}`,
      color,
    };

    addMemberToGroup(groupId, newMember);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150 p-0 sm:p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-t-3xl sm:rounded-3xl w-full max-w-md shadow-2xl overflow-hidden animate-in slide-in-from-bottom-6 sm:zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
                Add Group Member
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                To &quot;{group?.name}&quot;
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

        <div className="p-5 space-y-4">
          {/* Quick Add Existing Friends */}
          {availableFriends.length > 0 && (
            <div>
              <div className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                Quick Add Friends
              </div>
              <div className="space-y-1.5">
                {availableFriends.map((friend) => (
                  <button
                    key={friend.id}
                    onClick={() => handleAddFriend(friend)}
                    className="w-full flex items-center justify-between p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-emerald-500 hover:bg-emerald-50/40 dark:hover:bg-emerald-950/30 text-left transition"
                  >
                    <div className="flex items-center gap-2.5">
                      <img
                        src={friend.avatar}
                        alt={friend.name}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                          {friend.name}
                        </div>
                        <div className="text-[10px] text-slate-500">{friend.email}</div>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      + Add
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Or Enter Custom Details */}
          <form onSubmit={handleCreateNewMember} className="space-y-3 pt-1">
            <div className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              Or Invite by Name & Email
            </div>
            <input
              type="text"
              required
              placeholder="Full Name (e.g. Sam Wilson)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <input
              type="email"
              placeholder="Gmail Address (e.g. sam@gmail.com)"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!name.trim()}
                className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold shadow-md shadow-emerald-600/30"
              >
                Add Member
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
