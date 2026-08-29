'use client';

import React, { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useApp } from '@/context/AppContext';
import { collection, query, where, getDocs, doc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Group } from '@/lib/types';
import { Loader2, Users } from 'lucide-react';

export default function JoinGroupPage({ params }: { params: Promise<{ code: string }> }) {
  const resolvedParams = use(params);
  const router = useRouter();
  const { currentUser } = useAuth();
  const { groups } = useApp();
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function joinGroup() {
      if (!currentUser) return;
      
      try {
        const code = resolvedParams.code.toUpperCase();

        if (!db) {
          setError('Database not configured.');
          setLoading(false);
          return;
        }
        
        // 1. Check if user is already in this group (maybe they have it in AppContext)
        const existingGroup = groups.find(g => g.inviteCode === code);
        if (existingGroup) {
          router.push(`/groups/${existingGroup.id}`);
          return;
        }

        // 2. Fetch the group from Firestore
        const q = query(collection(db, 'groups'), where('inviteCode', '==', code));
        const snap = await getDocs(q);
        
        if (snap.empty) {
          setError('Invalid or expired invite link.');
          setLoading(false);
          return;
        }
        
        const group = snap.docs[0].data() as Group;
        
        // 3. Add user to group members and memberIds
        const isMember = group.memberIds.includes(currentUser.id);
        
        if (!isMember) {
          const newMember = {
            id: currentUser.id,
            name: currentUser.name,
            email: currentUser.email,
            avatar: currentUser.avatar,
            color: '#10B981'
          };
          
          group.members.push(newMember);
          group.memberIds.push(currentUser.id);
          group.updatedAt = Date.now();
          
          // Save to Firestore
          await setDoc(doc(db, 'groups', group.id), group, { merge: true });
        }
        
        // 4. Force a reload so AppContext re-fetches with the new memberIds
        window.location.href = `/groups/${group.id}`;
        
      } catch (err) {
        console.error(err);
        setError('Failed to join group.');
        setLoading(false);
      }
    }
    
    joinGroup();
  }, [currentUser, resolvedParams.code, groups, router]);

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
      {loading ? (
        <div className="flex flex-col items-center text-emerald-500 bg-slate-900 p-8 rounded-3xl border border-slate-800 shadow-xl">
          <Users className="w-12 h-12 mb-4 text-emerald-400" />
          <Loader2 className="w-8 h-8 animate-spin mb-4 text-emerald-500" />
          <p className="text-slate-300 font-medium">Joining group...</p>
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl text-center max-w-sm shadow-xl">
          <h2 className="text-xl font-bold text-rose-500 mb-2">Oops!</h2>
          <p className="text-slate-400 mb-6">{error}</p>
          <button 
            onClick={() => router.push('/')}
            className="px-6 py-2 bg-slate-800 text-white rounded-xl hover:bg-slate-700 transition"
          >
            Go to Dashboard
          </button>
        </div>
      )}
    </div>
  );
}
