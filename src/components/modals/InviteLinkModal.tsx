'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { X, Copy, Check, Share2, QrCode } from 'lucide-react';

interface InviteLinkModalProps {
  groupId: string;
  onClose: () => void;
}

export function InviteLinkModal({ groupId, onClose }: InviteLinkModalProps) {
  const { getGroup } = useApp();
  const group = getGroup(groupId);
  const [copied, setCopied] = useState(false);

  const inviteUrl = typeof window !== 'undefined' && group?.inviteCode ? `${window.location.origin}/join/${group.inviteCode}` : '';

  const handleCopy = () => {
    if (typeof navigator !== 'undefined') {
      navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleNativeShare = () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      navigator.share({
        title: `Join ${group?.name} on Splitwise`,
        text: `Split expenses with us in "${group?.name}"!`,
        url: inviteUrl,
      }).catch(() => {});
    } else {
      handleCopy();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150 p-0 sm:p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-t-3xl sm:rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden animate-in slide-in-from-bottom-6 sm:zoom-in-95 duration-200">
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-teal-100 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
                Invite to Group
              </h3>
              <p className="text-xs text-slate-500 truncate max-w-[200px]">
                {group?.name}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-center">
          {/* QR code representation */}
          <div className="w-36 h-36 mx-auto bg-slate-50 dark:bg-slate-800 p-3 rounded-2xl border border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center shadow-inner">
            <QrCode className="w-24 h-24 text-emerald-600 dark:text-emerald-400" />
            <span className="text-xs text-slate-500 mt-1 font-mono tracking-widest font-black uppercase">{group?.inviteCode}</span>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            Anyone with this link can view the group, view balances, and add expenses.
          </p>

          <div className="flex gap-2">
            <input
              type="text"
              readOnly
              value={inviteUrl}
              className="flex-1 px-3 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
            />
            <button
              onClick={handleCopy}
              className="px-3 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl text-xs font-bold flex items-center gap-1 text-slate-700 dark:text-slate-300"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          <button
            onClick={handleNativeShare}
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-md shadow-emerald-600/30 flex items-center justify-center gap-2"
          >
            <Share2 className="w-4 h-4" />
            <span>Share Link via WhatsApp / Social</span>
          </button>
        </div>
      </div>
    </div>
  );
}
