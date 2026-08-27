'use client';

import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useApp } from '@/context/AppContext';
import {
  X,
  LogOut,
  CreditCard,
  User,
  Shield,
  Trash2,
  ChevronRight,
} from 'lucide-react';

interface UserSwitcherModalProps {
  onClose: () => void;
}

export function UserSwitcherModal({ onClose }: UserSwitcherModalProps) {
  const { currentUser, signOut, updateProfile } = useAuth();
  const { resetAllData } = useApp();

  const [editingUpi, setEditingUpi] = useState(false);
  const [upiValue, setUpiValue] = useState(currentUser?.upiId || '');
  const [signingOut, setSigningOut] = useState(false);

  if (!currentUser) return null;

  const handleSaveUpi = () => {
    updateProfile({ upiId: upiValue });
    setEditingUpi(false);
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOut();
    onClose();
  };

  const handleResetData = () => {
    if (confirm('Delete ALL your groups and expenses? This cannot be undone.')) {
      resetAllData();
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <User className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">My Account</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Active Profile Info */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/30 border border-emerald-200/60 dark:border-emerald-800/40 flex items-center gap-3.5">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-14 h-14 rounded-full ring-2 ring-emerald-500 object-cover"
            />
            <div className="flex-1 min-w-0">
              <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100 truncate flex items-center gap-1.5">
                {currentUser.name}
                <span className="px-1.5 py-0.5 text-[10px] font-bold bg-emerald-500 text-white rounded">
                  Active
                </span>
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                {currentUser.email}
              </p>
              <div className="flex items-center gap-1 mt-1 text-[11px] text-emerald-700 dark:text-emerald-300">
                <Shield className="w-3 h-3" />
                <span>Signed in with Google</span>
              </div>
            </div>
          </div>

          {/* UPI / Payment ID */}
          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-slate-400" />
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">UPI / Payment ID</span>
              </div>
              <button
                onClick={() => setEditingUpi(!editingUpi)}
                className="text-[11px] text-emerald-600 hover:text-emerald-500 font-semibold"
              >
                {editingUpi ? 'Cancel' : 'Edit'}
              </button>
            </div>
            {editingUpi ? (
              <div className="flex gap-2 mt-1">
                <input
                  type="text"
                  placeholder="e.g. username@okhdfcbank"
                  value={upiValue}
                  onChange={(e) => setUpiValue(e.target.value)}
                  className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <button
                  onClick={handleSaveUpi}
                  className="px-3 py-1.5 text-xs font-bold bg-emerald-600 text-white rounded-lg hover:bg-emerald-500"
                >
                  Save
                </button>
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {currentUser.upiId || (
                  <span className="italic text-slate-400">Not set — add your UPI ID for easy payments</span>
                )}
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="space-y-1.5 pt-1 border-t border-slate-100 dark:border-slate-800">
            {/* Clear data */}
            <button
              onClick={handleResetData}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-left hover:bg-rose-50 dark:hover:bg-rose-950/30 group transition"
            >
              <div className="flex items-center gap-2.5">
                <Trash2 className="w-4 h-4 text-slate-400 group-hover:text-rose-500 transition" />
                <div>
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 group-hover:text-rose-600 dark:group-hover:text-rose-400">
                    Clear All My Data
                  </div>
                  <div className="text-[10px] text-slate-400">Delete all your groups &amp; expenses</div>
                </div>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-rose-400" />
            </button>

            {/* Sign out */}
            <button
              onClick={handleSignOut}
              disabled={signingOut}
              id="sign-out-btn"
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-left hover:bg-rose-50 dark:hover:bg-rose-950/30 group transition disabled:opacity-60"
            >
              <div className="flex items-center gap-2.5">
                <LogOut className="w-4 h-4 text-slate-400 group-hover:text-rose-500 transition" />
                <div>
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 group-hover:text-rose-600 dark:group-hover:text-rose-400">
                    {signingOut ? 'Signing out…' : 'Sign Out'}
                  </div>
                  <div className="text-[10px] text-slate-400">You&apos;ll need to sign in again</div>
                </div>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-rose-400" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
