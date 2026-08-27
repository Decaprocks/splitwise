'use client';

import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useApp } from '@/context/AppContext';
import { SUPPORTED_CURRENCIES } from '@/lib/currencies';
import {
  ShieldCheck,
  RotateCcw,
  LogOut,
  CheckCircle2,
} from 'lucide-react';

export default function ProfilePage() {
  const { currentUser, updateProfile, signOut } = useAuth();
  const { selectedCurrency, setSelectedCurrency, resetAllData } = useApp();

  const [name, setName] = useState(currentUser?.name ?? '');
  const [upiId, setUpiId] = useState(currentUser?.upiId || '');
  const [isSaved, setIsSaved] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  if (!currentUser) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: name.trim() || currentUser.name,
      upiId: upiId.trim() || undefined,
      currency: selectedCurrency,
    });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOut();
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-slate-100">
          Account &amp; Preferences
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Manage your personal details, payment handles, and currency
        </p>
      </div>

      {/* Profile Card */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-xs space-y-5">
        {/* Avatar + Info */}
        <div className="flex items-center gap-4">
          <img
            src={currentUser.avatar}
            alt={currentUser.name}
            referrerPolicy="no-referrer"
            className="w-16 h-16 rounded-full object-cover ring-4 ring-emerald-500/30"
          />
          <div>
            <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">
              {currentUser.name}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">{currentUser.email}</p>
            <div className="mt-1.5 flex items-center gap-1.5">
              <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 rounded-md flex items-center gap-1">
                <svg className="w-2.5 h-2.5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.65v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.14z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.24v3.15C3.26 21.36 7.33 24 12 24z" />
                  <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.24C.45 8.15 0 9.99 0 12s.45 3.85 1.24 5.42l4.04-3.15z" />
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.24 6.58l4.04 3.15c.95-2.83 3.6-4.98 6.72-4.98z" />
                </svg>
                Signed in with Google
              </span>
            </div>
          </div>
        </div>

        {/* Edit Form */}
        <form onSubmit={handleSave} className="space-y-4 pt-2">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Display Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs font-semibold focus:ring-1 focus:ring-emerald-500 focus:outline-none"
            />
            <p className="text-[10px] text-slate-400 mt-1">
              Pulled from your Google account. You can customize it here.
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              UPI ID / Payment Handle
            </label>
            <input
              type="text"
              placeholder="username@okhdfcbank or PayPal tag"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs font-semibold focus:ring-1 focus:ring-emerald-500 focus:outline-none"
            />
            <p className="text-[10px] text-slate-400 mt-1">
              Friends can use this to send you 1-click settlements.
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Default Currency
            </label>
            <select
              value={selectedCurrency}
              onChange={(e) => setSelectedCurrency(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs font-semibold focus:ring-1 focus:ring-emerald-500 focus:outline-none"
            >
              {SUPPORTED_CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.symbol} {c.name} ({c.code})
                </option>
              ))}
            </select>
          </div>

          <div className="pt-2 flex items-center justify-between">
            <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
              {isSaved && <><CheckCircle2 className="w-3.5 h-3.5" /> Profile saved!</>}
            </span>
            <button
              type="submit"
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/30 active:scale-95 transition"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>

      {/* Free Tier Info */}
      <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-xs space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-500" />
          <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
            Free-Tier Cloud Architecture
          </h3>
        </div>
        <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-1 list-disc list-inside leading-relaxed">
          <li><strong>Hosting:</strong> Vercel (Free Hobby Plan)</li>
          <li><strong>Authentication:</strong> Google OAuth via Firebase Auth (free, unlimited sign-ins)</li>
          <li><strong>Database:</strong> Firestore + localStorage (free Spark Plan)</li>
          <li><strong>Session:</strong> Stays signed in for 7 days on this browser</li>
        </ul>
      </div>

      {/* Danger Zone */}
      <div className="p-4 rounded-2xl border border-rose-200 dark:border-rose-950 bg-rose-50/50 dark:bg-rose-950/20 space-y-3">
        <h3 className="text-xs font-bold text-rose-700 dark:text-rose-400 uppercase tracking-wider">
          Danger Zone
        </h3>
        <div className="flex flex-col sm:flex-row gap-2">
          <button
            onClick={() => {
              if (confirm('Delete ALL your groups and expenses? This cannot be undone.')) {
                resetAllData();
                alert('All data cleared!');
              }
            }}
            className="flex-1 px-3 py-2 bg-rose-600/10 hover:bg-rose-600/20 text-rose-600 dark:text-rose-400 border border-rose-300 dark:border-rose-800 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Clear All My Data
          </button>
          <button
            onClick={handleSignOut}
            disabled={signingOut}
            id="profile-sign-out-btn"
            className="flex-1 px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 disabled:opacity-60"
          >
            <LogOut className="w-3.5 h-3.5" />
            {signingOut ? 'Signing out…' : 'Sign Out'}
          </button>
        </div>
      </div>
    </div>
  );
}
