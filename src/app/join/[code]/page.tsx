'use client';

import React, { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useApp } from '@/context/AppContext';
import { lookupInviteCode, getGroupById, addUserToGroupInCloud } from '@/lib/storage';
import { Loader2, Users, AlertTriangle } from 'lucide-react';

export default function JoinGroupPage({ params }: { params: Promise<{ code: string }> }) {
  const resolvedParams = use(params);
  const router = useRouter();
  const { currentUser } = useAuth();
  const { groups } = useApp();
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState('Looking up invite code...');

  useEffect(() => {
    async function joinGroup() {
      if (!currentUser) return;
      
      try {
        const code = resolvedParams.code.toUpperCase();
        
        // 1. Check if user is already in this group locally
        const existingGroup = groups.find(g => g.inviteCode === code);
        if (existingGroup) {
          router.push(`/groups/${existingGroup.id}`);
          return;
        }

        // 2. Look up the invite code in the public 'invites' collection
        setStatus('Looking up invite code...');
        const groupId = await lookupInviteCode(code);
        
        if (!groupId) {
          setError('Invalid invite code. Please check the code and try again.');
          setLoading(false);
          return;
        }

        // 3. Fetch the group document directly by ID
        setStatus('Fetching group details...');
        const group = await getGroupById(groupId);
        
        if (!group) {
          setError('Group not found. It may have been deleted.');
          setLoading(false);
          return;
        }
        
        // 4. Check if already a member
        if (group.memberIds?.includes(currentUser.id)) {
          window.location.href = `/groups/${group.id}`;
          return;
        }

        // 5. Add current user to the group
        setStatus('Joining group...');
        const newMember = {
          id: currentUser.id,
          name: currentUser.name,
          email: currentUser.email,
          avatar: currentUser.avatar,
          color: '#10B981',
        };
        
        await addUserToGroupInCloud(group.id, newMember, group.memberIds || []);
        
        // 6. Full page reload so AppContext re-fetches with the updated memberIds
        setStatus('Redirecting...');
        window.location.href = `/groups/${group.id}`;
        
      } catch (err) {
        console.error('Join group error:', err);
        setError('Something went wrong. Please try again.');
        setLoading(false);
      }
    }
    
    joinGroup();
  }, [currentUser, resolvedParams.code, groups, router]);

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
      {loading ? (
        <div className="flex flex-col items-center bg-slate-900 p-8 rounded-3xl border border-slate-800 shadow-xl max-w-sm w-full">
          <Users className="w-12 h-12 mb-4 text-emerald-400" />
          <Loader2 className="w-8 h-8 animate-spin mb-4 text-emerald-500" />
          <p className="text-slate-300 font-medium text-sm">{status}</p>
          <p className="text-slate-500 text-xs mt-2">Code: {resolvedParams.code.toUpperCase()}</p>
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl text-center max-w-sm w-full shadow-xl">
          <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-slate-200 mb-2">Couldn&apos;t Join</h2>
          <p className="text-slate-400 text-sm mb-6">{error}</p>
          <div className="flex gap-3">
            <button 
              onClick={() => router.push('/')}
              className="flex-1 px-4 py-2.5 bg-slate-800 text-slate-300 rounded-xl hover:bg-slate-700 transition text-sm font-medium"
            >
              Dashboard
            </button>
            <button 
              onClick={() => window.location.reload()}
              className="flex-1 px-4 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-500 transition text-sm font-bold"
            >
              Retry
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
