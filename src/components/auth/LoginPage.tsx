'use client';

import React, { useState } from 'react';
import { Wallet, Shield, Users2, BarChart3, ArrowRight, Zap, Mail, Lock } from 'lucide-react';

interface LoginPageProps {
  onGoogleSignIn: () => Promise<void>;
  onEmailSignIn: (email: string, pass: string) => Promise<void>;
  onEmailSignUp: (email: string, pass: string, name: string) => Promise<void>;
  isLoading?: boolean;
  error?: string | null;
}

export function LoginPage({ onGoogleSignIn, onEmailSignIn, onEmailSignUp, isLoading, error }: LoginPageProps) {
  const [signing, setSigning] = useState(false);
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSigning(true);
    try {
      if (mode === 'login') {
        await onEmailSignIn(email, password);
      } else {
        await onEmailSignUp(email, password, name || email.split('@')[0]);
      }
    } catch {
      setSigning(false);
    }
  };

  const handleSignIn = async () => {
    setSigning(true);
    try {
      await onGoogleSignIn();
    } catch {
      setSigning(false);
    }
  };

  const features = [
    {
      icon: Users2,
      title: 'Group Expense Splitting',
      desc: 'Split bills equally, by exact amounts, percentages, or custom shares',
    },
    {
      icon: Zap,
      title: 'Debt Simplification Algorithm',
      desc: 'Automatically minimizes the number of transactions to settle all debts',
    },
    {
      icon: BarChart3,
      title: 'Spending Analytics',
      desc: 'Visual breakdown of spending by category, member, and group',
    },
    {
      icon: Shield,
      title: 'Secure & Private',
      desc: 'Your data is tied to your Google account and only visible to you',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-950">
      {/* Left Panel — Branding (hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-slate-900 via-emerald-950/30 to-slate-900 p-12 flex-col justify-between overflow-hidden">
        {/* Background decorative elements */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2 pointer-events-none" />

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/30">
            <Wallet className="w-6 h-6 text-white" />
          </div>
          <div>
            <span className="text-2xl font-black tracking-tight bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
              Splitwise
            </span>
            <span className="ml-2 text-[10px] font-extrabold uppercase tracking-widest text-emerald-500/70">
              Pro
            </span>
          </div>
        </div>

        {/* Tagline */}
        <div className="relative z-10 space-y-6">
          <h1 className="text-4xl xl:text-5xl font-black text-white leading-tight">
            Split expenses.
            <br />
            <span className="bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
              Not friendships.
            </span>
          </h1>
          <p className="text-base text-slate-400 leading-relaxed max-w-md">
            Track group expenses for trips, flats, dinners, and events. Our debt simplification 
            algorithm figures out who owes whom — in the fewest possible transactions.
          </p>

          {/* Feature list */}
          <div className="grid grid-cols-1 gap-4 pt-4">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/20 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-200">{feature.title}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{feature.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom badge */}
        <div className="relative z-10 flex items-center gap-2 text-xs text-slate-600">
          <Shield className="w-3.5 h-3.5 text-emerald-700" />
          <span>100% Free. Powered by Google Firebase. No credit card required.</span>
        </div>
      </div>

      {/* Right Panel — Login Form */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-10 bg-slate-950">
        <div className="w-full max-w-sm space-y-8">
          {/* Mobile logo */}
          <div className="flex lg:hidden items-center justify-center gap-3 mb-2">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/30">
              <Wallet className="w-5 h-5 text-white" />
            </div>
            <span className="text-2xl font-black bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
              Splitwise
            </span>
          </div>

          {/* Welcome Text */}
          <div className="text-center space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              Welcome back 👋
            </h2>
            <p className="text-sm text-slate-400">
              Sign in with your Gmail to access your groups and expenses
            </p>
          </div>

          {/* Tabs */}
          <div className="flex p-1 bg-slate-900 rounded-2xl border border-slate-800">
            <button
              onClick={() => setMode('login')}
              className={`flex-1 py-2 text-sm font-bold rounded-xl transition-all ${
                mode === 'login' ? 'bg-slate-800 text-white shadow' : 'text-slate-400 hover:text-slate-300'
              }`}
            >
              Log In
            </button>
            <button
              onClick={() => setMode('signup')}
              className={`flex-1 py-2 text-sm font-bold rounded-xl transition-all ${
                mode === 'signup' ? 'bg-slate-800 text-white shadow' : 'text-slate-400 hover:text-slate-300'
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleEmailSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Users2 className="h-5 w-5 text-slate-500" />
                </div>
                <input
                  type="text"
                  placeholder="Your Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-11 pr-4 py-3.5 bg-slate-900/50 border border-slate-800 rounded-2xl text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
                  required
                />
              </div>
            )}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Mail className="h-5 w-5 text-slate-500" />
              </div>
              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-11 pr-4 py-3.5 bg-slate-900/50 border border-slate-800 rounded-2xl text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
                required
              />
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Lock className="h-5 w-5 text-slate-500" />
              </div>
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-11 pr-4 py-3.5 bg-slate-900/50 border border-slate-800 rounded-2xl text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
                required
              />
            </div>

            <button
              type="submit"
              disabled={signing || isLoading}
              className="w-full flex items-center justify-center gap-3.5 px-6 py-4 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-bold text-sm rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {signing || isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <span>{mode === 'login' ? 'Sign In' : 'Create Account'}</span>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative flex items-center gap-3 mt-6 mb-4">
            <div className="flex-1 h-px bg-slate-800" />
            <span className="text-xs text-slate-500 font-medium">OR</span>
            <div className="flex-1 h-px bg-slate-800" />
          </div>

          <div className="space-y-4">
            {/* Google Sign-In Button */}
            <button
              id="google-signin-btn"
              type="button"
              onClick={handleSignIn}
              disabled={signing || isLoading}
              className="w-full flex items-center justify-center gap-3.5 px-6 py-3.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-white font-bold text-sm rounded-2xl transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed group"
            >
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.65v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.14z" />
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.24v3.15C3.26 21.36 7.33 24 12 24z" />
                <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.24C.45 8.15 0 9.99 0 12s.45 3.85 1.24 5.42l4.04-3.15z" />
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.24 6.58l4.04 3.15c.95-2.83 3.6-4.98 6.72-4.98z" />
              </svg>
              <span>Continue with Google</span>
            </button>

            {/* Error Message */}
            {error && (
              <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-800/60 text-xs text-rose-400 text-center">
                {error}
              </div>
            )}

            {/* Divider */}
            <div className="relative flex items-center gap-3">
              <div className="flex-1 h-px bg-slate-800" />
              <span className="text-xs text-slate-600">What you get</span>
              <div className="flex-1 h-px bg-slate-800" />
            </div>

            {/* Quick feature pills (mobile only) */}
            <div className="flex flex-wrap gap-2 justify-center">
              {['Group Trips 🏖️', 'Flat Expenses 🏠', 'Debt Simplification ⚡', 'Multi-currency 🌐'].map((pill) => (
                <span
                  key={pill}
                  className="px-3 py-1.5 rounded-full text-[11px] font-semibold bg-slate-900 border border-slate-800 text-slate-400"
                >
                  {pill}
                </span>
              ))}
            </div>
          </div>

          {/* Session info */}
          <div className="flex items-center justify-center gap-2 text-xs text-slate-600">
            <Shield className="w-3.5 h-3.5 text-emerald-700" />
            <span>You&apos;ll stay logged in for 7 days on this browser</span>
          </div>

          {/* Footer */}
          <p className="text-center text-[11px] text-slate-700 leading-relaxed">
            By signing in, your data is stored securely in Google Firebase
            and only accessible to your Gmail account.
          </p>
        </div>
      </div>
    </div>
  );
}
