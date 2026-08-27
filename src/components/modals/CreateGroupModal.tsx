'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { GROUP_TYPES } from '@/lib/categories';
import { GroupType, GroupMember } from '@/lib/types';
import { SUPPORTED_CURRENCIES } from '@/lib/currencies';
import {
  X,
  Plus,
  Users2,
  Trash2,
  Sparkles,
  Plane,
  Home,
  Heart,
  PartyPopper,
  Briefcase,
  Smile,
} from 'lucide-react';
import { useRouter } from 'next/navigation';

interface CreateGroupModalProps {
  onClose: () => void;
}

const EMOJI_OPTIONS = ['🏖️', '✈️', '🏠', '🍕', '🍻', '🚗', '🏔️', '🎉', '💑', '💼', '🏕️', '🏄‍♂️'];
const COVER_IMAGES = [
  'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=800&q=80',
];

export function CreateGroupModal({ onClose }: CreateGroupModalProps) {
  const router = useRouter();
  const { createGroup, selectedCurrency } = useApp();
  const { currentUser, allUsers } = useAuth();

  const [name, setName] = useState('');
  const [type, setType] = useState<GroupType>('trip');
  const [emoji, setEmoji] = useState('🏖️');
  const [currency, setCurrency] = useState(selectedCurrency);
  const [coverImage, setCoverImage] = useState(COVER_IMAGES[0]);

  // Initial members includes current user + option to select other friends
  const otherUsers = allUsers.filter((u) => u.id !== currentUser.id);
  const [selectedFriends, setSelectedFriends] = useState<string[]>(
    otherUsers.slice(0, 2).map((u) => u.id)
  );

  const [customMemberName, setCustomMemberName] = useState('');
  const [customMemberEmail, setCustomMemberEmail] = useState('');
  const [customMembers, setCustomMembers] = useState<GroupMember[]>([]);

  const handleAddCustomMember = () => {
    if (!customMemberName.trim()) return;
    const colors = ['#10B981', '#3B82F6', '#EC4899', '#8B5CF6', '#F59E0B', '#06B6D4'];
    const color = colors[Math.floor(Math.random() * colors.length)];
    const id = `custom_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const email = customMemberEmail.trim() || `${customMemberName.toLowerCase().replace(/\s+/g, '')}@gmail.com`;

    const newMember: GroupMember = {
      id,
      name: customMemberName.trim(),
      email,
      avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(customMemberName)}`,
      color,
    };

    setCustomMembers([...customMembers, newMember]);
    setCustomMemberName('');
    setCustomMemberEmail('');
  };

  const handleToggleFriend = (userId: string) => {
    if (selectedFriends.includes(userId)) {
      setSelectedFriends(selectedFriends.filter((id) => id !== userId));
    } else {
      setSelectedFriends([...selectedFriends, userId]);
    }
  };

  const handleRemoveCustomMember = (id: string) => {
    setCustomMembers(customMembers.filter((m) => m.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    // Build members list
    const finalMembers: GroupMember[] = [
      {
        id: currentUser.id,
        name: `${currentUser.name} (You)`,
        email: currentUser.email,
        avatar: currentUser.avatar,
        color: '#10B981',
      },
    ];

    // Add selected friends
    selectedFriends.forEach((fId) => {
      const u = allUsers.find((user) => user.id === fId);
      if (u) {
        finalMembers.push({
          id: u.id,
          name: u.name,
          email: u.email,
          avatar: u.avatar,
          color: '#3B82F6',
        });
      }
    });

    // Add custom members
    customMembers.forEach((m) => finalMembers.push(m));

    const newGroup = createGroup({
      name: name.trim(),
      type,
      emoji,
      currency,
      members: finalMembers,
      coverImage,
    });

    onClose();
    router.push(`/groups/${newGroup.id}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150 p-0 sm:p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-t-3xl sm:rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden max-h-[92vh] flex flex-col animate-in slide-in-from-bottom-6 sm:zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Users2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
                Create New Group
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Organize trips, flats, dinners, and events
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-5 space-y-4 overflow-y-auto flex-1">
          {/* Emoji + Name */}
          <div className="flex gap-2">
            <div className="relative">
              <button
                type="button"
                className="w-12 h-12 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-2xl flex items-center justify-center hover:scale-105 transition"
              >
                {emoji}
              </button>
            </div>
            <div className="flex-1">
              <input
                type="text"
                required
                placeholder="Group Name (e.g. Manali Trek, Flat 401)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-12 px-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-sm font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Quick Emoji Picker */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {EMOJI_OPTIONS.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => setEmoji(em)}
                className={`p-1.5 rounded-xl border text-base transition ${
                  emoji === em
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 scale-110'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50'
                }`}
              >
                {em}
              </button>
            ))}
          </div>

          {/* Group Type Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Group Type
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
              {Object.entries(GROUP_TYPES).map(([key, val]) => {
                const isSelected = type === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setType(key as GroupType);
                      setEmoji(val.emoji);
                    }}
                    className={`p-2 rounded-xl border text-center transition ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <div className="text-base mb-0.5">{val.emoji}</div>
                    <div className="text-[10px] truncate">{val.name.split('/')[0]}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Currency */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Group Currency
            </label>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs font-semibold focus:ring-1 focus:ring-emerald-500"
            >
              {SUPPORTED_CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.symbol} {c.name} ({c.code})
                </option>
              ))}
            </select>
          </div>

          {/* Select Members from Friends List */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Add Members ({1 + selectedFriends.length + customMembers.length} total)
            </label>

            {/* Current user badge */}
            <div className="flex items-center gap-2 p-2 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-800/40 mb-2">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-6 h-6 rounded-full object-cover ring-1 ring-emerald-500"
              />
              <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                {currentUser.name} (You - Admin)
              </span>
            </div>

            {/* Friends list checkboxes */}
            <div className="space-y-1.5 mb-3">
              {otherUsers.map((friend) => {
                const isSelected = selectedFriends.includes(friend.id);
                return (
                  <button
                    key={friend.id}
                    type="button"
                    onClick={() => handleToggleFriend(friend.id)}
                    className={`w-full flex items-center justify-between p-2 rounded-xl border text-left transition ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/30'
                        : 'border-slate-200 dark:border-slate-800 opacity-60'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <img
                        src={friend.avatar}
                        alt={friend.name}
                        className="w-6 h-6 rounded-full object-cover"
                      />
                      <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {friend.name}
                      </span>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                        isSelected
                          ? 'bg-emerald-500 text-white'
                          : 'bg-slate-200 dark:bg-slate-700 text-slate-600'
                      }`}
                    >
                      {isSelected ? 'Added' : '+ Add'}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Custom members added */}
            {customMembers.length > 0 && (
              <div className="space-y-1 mb-2">
                {customMembers.map((cm) => (
                  <div
                    key={cm.id}
                    className="flex items-center justify-between p-1.5 pl-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  >
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {cm.name} ({cm.email})
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveCustomMember(cm.id)}
                      className="p-1 text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Add New Custom Member */}
            <div className="p-2.5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 flex gap-2">
              <input
                type="text"
                placeholder="New person's name"
                value={customMemberName}
                onChange={(e) => setCustomMemberName(e.target.value)}
                className="flex-1 px-2.5 py-1 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
              />
              <button
                type="button"
                onClick={handleAddCustomMember}
                disabled={!customMemberName.trim()}
                className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-bold rounded-lg"
              >
                + Add
              </button>
            </div>
          </div>

          {/* Submit Actions */}
          <div className="pt-2 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold shadow-md shadow-emerald-600/30 flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Create Group</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
