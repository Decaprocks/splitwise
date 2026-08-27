'use client';

import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useApp } from '@/context/AppContext';
import {
  X,
  UserCheck,
  Plus,
  RotateCcw,
  Sparkles,
  ShieldCheck,
  Mail,
  CreditCard,
} from 'lucide-react';

interface UserSwitcherModalProps {
  onClose: () => void;
}

export function UserSwitcherModal({ onClose }: UserSwitcherModalProps) {
  const {
    currentUser,
    allUsers,
    switchUser,
    signInWithGoogle,
    isGoogleAuthEnabled,
    addNewUser,
    updateProfile,
  } = useAuth();
  const { resetAllData } = useApp();

  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [editingUpi, setEditingUpi] = useState(false);
  const [upiValue, setUpiValue] = useState(currentUser.upiId || '');

  const handleAddNewUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const email = newEmail.trim() || `${newName.toLowerCase().replace(/\s+/g, '')}@gmail.com`;
    const created = addNewUser(newName.trim(), email);
    switchUser(created.id);
    setIsAddingNew(false);
    setNewName('');
    setNewEmail('');
  };

  const handleSaveUpi = () => {
    updateProfile({ upiId: upiValue });
    setEditingUpi(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <UserCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
                Account & Switch User
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Multi-user testing & Google Sign-In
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

        <div className="p-5 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Active Profile Info */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/30 border border-emerald-200/60 dark:border-emerald-800/40 flex items-center gap-3.5">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-12 h-12 rounded-full ring-2 ring-emerald-500 object-cover"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100 truncate">
                  {currentUser.name}
                </h4>
                <span className="px-1.5 py-0.5 text-[10px] font-bold bg-emerald-500 text-white rounded">
                  Active
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {currentUser.email}
              </p>
              <div className="mt-1 flex items-center gap-1 text-[11px] text-emerald-700 dark:text-emerald-300 font-medium">
                <CreditCard className="w-3 h-3" />
                <span>UPI: {currentUser.upiId || 'Not configured'}</span>
                <button
                  onClick={() => setEditingUpi(!editingUpi)}
                  className="ml-1 text-[10px] underline hover:text-emerald-800"
                >
                  Edit
                </button>
              </div>
            </div>
          </div>

          {editingUpi && (
            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 flex gap-2">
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
          )}

          {/* Google Sign-in Action */}
          <div className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-white dark:bg-slate-700 flex items-center justify-center shadow-sm">
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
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
                    Sign in with Google (Gmail)
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {isGoogleAuthEnabled
                      ? 'Live Firebase Auth Enabled'
                      : 'Simulate or connect via .env'}
                  </div>
                </div>
              </div>
              <button
                onClick={() => {
                  signInWithGoogle();
                  onClose();
                }}
                className="px-3 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-xl transition shadow-sm"
              >
                Sign In
              </button>
            </div>
          </div>

          {/* Quick User Switcher */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Simulate Other Users
              </span>
              <span className="text-[10px] text-slate-400">
                1-click switch to test balances
              </span>
            </div>

            <div className="space-y-1.5">
              {allUsers.map((user) => {
                const isActive = user.id === currentUser.id;
                return (
                  <button
                    key={user.id}
                    onClick={() => {
                      switchUser(user.id);
                      onClose();
                    }}
                    className={`w-full flex items-center justify-between p-2.5 rounded-xl border transition text-left ${
                      isActive
                        ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/30'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                          {user.name}
                          {isActive && (
                            <span className="text-[9px] text-emerald-600 font-bold bg-emerald-100 dark:bg-emerald-900/60 px-1 py-0.2 rounded">
                              Current
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-500 truncate max-w-[200px]">
                          {user.email}
                        </div>
                      </div>
                    </div>
                    {isActive ? (
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    ) : (
                      <span className="text-xs font-medium text-slate-400 group-hover:text-slate-600">
                        Switch
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Add New Profile */}
          {isAddingNew ? (
            <form
              onSubmit={handleAddNewUser}
              className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2.5"
            >
              <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Add New Friend / Member
              </div>
              <input
                type="text"
                required
                placeholder="Full Name (e.g. John Doe)"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <input
                type="email"
                placeholder="Gmail / Email (optional)"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <div className="flex gap-2 justify-end pt-1">
                <button
                  type="button"
                  onClick={() => setIsAddingNew(false)}
                  className="px-3 py-1 text-xs text-slate-500 hover:text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1 text-xs font-bold bg-emerald-600 text-white rounded-lg hover:bg-emerald-500"
                >
                  Add & Switch
                </button>
              </div>
            </form>
          ) : (
            <button
              onClick={() => setIsAddingNew(true)}
              className="w-full py-2 px-3 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:border-emerald-500 hover:text-emerald-600 flex items-center justify-center gap-1.5 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Another Member Profile</span>
            </button>
          )}

          {/* Reset Demo Data Button */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={() => {
                if (confirm('Reset all expenses and groups back to fresh demo state?')) {
                  resetAllData();
                  onClose();
                }
              }}
              className="w-full flex items-center justify-center gap-1.5 text-xs text-slate-400 hover:text-rose-500 transition py-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Sample Data</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
