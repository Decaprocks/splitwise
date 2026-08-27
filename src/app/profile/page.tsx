'use client';

import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useApp } from '@/context/AppContext';
import { SUPPORTED_CURRENCIES } from '@/lib/currencies';
import {
  User,
  CreditCard,
  Globe,
  RotateCcw,
  Sparkles,
  ShieldCheck,
  Smartphone,
  Mail,
  UserCheck,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import { UserSwitcherModal } from '@/components/layout/UserSwitcherModal';

export default function ProfilePage() {
  const {
    currentUser,
    updateProfile,
    signInWithGoogle,
    isGoogleAuthEnabled,
    signOut,
  } = useAuth();
  const { selectedCurrency, setSelectedCurrency, resetAllData } = useApp();

  const [name, setName] = useState(currentUser.name);
  const [upiId, setUpiId] = useState(currentUser.upiId || '');
  const [phone, setPhone] = useState(currentUser.phone || '');
  const [isSaved, setIsSaved] = useState(false);
  const [showSwitcherModal, setShowSwitcherModal] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: name.trim(),
      upiId: upiId.trim() || undefined,
      phone: phone.trim() || undefined,
      currency: selectedCurrency,
    });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-slate-100">
          Account & Preferences
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Manage your personal details, payment handles, and currency
        </p>
      </div>

      {/* Profile Card */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-xs space-y-5">
        <div className="flex items-center gap-4">
          <img
            src={currentUser.avatar}
            alt={currentUser.name}
            className="w-16 h-16 rounded-full object-cover ring-4 ring-emerald-500/30"
          />
          <div>
            <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">
              {currentUser.name}
            </h3>
            <p className="text-xs text-slate-500">{currentUser.email}</p>
            <div className="mt-1.5 flex items-center gap-2">
              <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 rounded-md">
                Active User
              </span>
              <button
                onClick={() => setShowSwitcherModal(true)}
                className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                Switch Account
              </button>
            </div>
          </div>
        </div>

        {/* Google Sign-in Box */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white dark:bg-slate-700 flex items-center justify-center shadow-xs">
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.65v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.14z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.24v3.15C3.26 21.36 7.33 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.24C.45 8.15 0 9.99 0 12s.45 3.85 1.24 5.42l4.04-3.15z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.24 6.58l4.04 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                />
              </svg>
            </div>
            <div>
              <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Google Authentication (Gmail)
              </div>
              <div className="text-[11px] text-slate-500">
                {isGoogleAuthEnabled
                  ? 'Connected to live Firebase Cloud Auth'
                  : 'Ready for Google OAuth (100% Free Tier)'}
              </div>
            </div>
          </div>
          <button
            onClick={signInWithGoogle}
            className="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-xs transition"
          >
            Sign in with Gmail
          </button>
        </div>

        {/* Profile Edit Form */}
        <form onSubmit={handleSave} className="space-y-4 pt-2">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Your Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs font-semibold focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              UPI ID / Payment Handle (e.g. yourname@okhdfcbank)
            </label>
            <input
              type="text"
              placeholder="username@okhdfcbank or PayPal tag"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs font-semibold focus:ring-1 focus:ring-emerald-500"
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
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs font-semibold focus:ring-1 focus:ring-emerald-500"
            >
              {SUPPORTED_CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.symbol} {c.name} ({c.code})
                </option>
              ))}
            </select>
          </div>

          <div className="pt-2 flex items-center justify-between">
            <span className="text-xs text-emerald-600 font-bold">
              {isSaved && '✓ Profile changes saved!'}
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

      {/* Free Tier & Deployment Information Card */}
      <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-xs space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-500" />
          <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
            Free-Tier Cloud Architecture
          </h3>
        </div>
        <p className="text-xs text-slate-500 leading-relaxed">
          This Splitwise application is built on 100% free-tier services:
        </p>
        <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-1 list-disc list-inside">
          <li><strong>Hosting:</strong> Vercel (Free Hobby Plan - unlimited bandwidth & edge deploys)</li>
          <li><strong>Authentication:</strong> Google OAuth via Firebase Auth (Free unlimited Google sign-ins)</li>
          <li><strong>Database:</strong> Google Cloud Firestore (Free Spark Plan: 50,000 reads/day)</li>
          <li><strong>Debt Engine:</strong> Instant client-side graph simplification ($O(N)$ minimal transaction solving)</li>
        </ul>
      </div>

      {/* Danger Zone: Reset Data */}
      <div className="p-4 rounded-2xl border border-rose-200 dark:border-rose-950 bg-rose-50/50 dark:bg-rose-950/20 flex items-center justify-between">
        <div>
          <div className="text-xs font-bold text-rose-700 dark:text-rose-400">
            Reset Sample Data
          </div>
          <div className="text-[11px] text-rose-500/80">
            Restore initial demo trips, flat expenses, and balances
          </div>
        </div>
        <button
          onClick={() => {
            if (confirm('Reset all expenses, groups, and settlements back to initial demo data?')) {
              resetAllData();
              alert('Data reset successfully!');
            }
          }}
          className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center gap-1"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {showSwitcherModal && (
        <UserSwitcherModal onClose={() => setShowSwitcherModal(false)} />
      )}
    </div>
  );
}
