'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile } from '@/lib/types';
import { DEMO_USERS } from '@/lib/mock-data';
import { loadCurrentUser, saveCurrentUser, loadStoredUsers, saveStoredUsers } from '@/lib/storage';
import { auth, googleProvider, isFirebaseConfigured } from '@/lib/firebase';
import { signInWithPopup, signOut as fbSignOut, onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';

interface AuthContextType {
  currentUser: UserProfile;
  allUsers: UserProfile[];
  isGoogleAuthEnabled: boolean;
  isLoading: boolean;
  signInWithGoogle: () => Promise<void>;
  switchUser: (userId: string) => void;
  updateProfile: (updated: Partial<UserProfile>) => void;
  signOut: () => Promise<void>;
  addNewUser: (name: string, email: string) => UserProfile;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<UserProfile>(DEMO_USERS[0]);
  const [allUsers, setAllUsers] = useState<UserProfile[]>(DEMO_USERS);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load initial stored users and current user
    const users = loadStoredUsers();
    const current = loadCurrentUser();
    setAllUsers(users);
    setCurrentUser(current);
    setIsLoading(false);

    // If Firebase Auth is enabled, listen for live auth state
    if (isFirebaseConfigured && auth) {
      const unsubscribe = onAuthStateChanged(auth, (fbUser: FirebaseUser | null) => {
        if (fbUser) {
          const matching = users.find((u) => u.email.toLowerCase() === fbUser.email?.toLowerCase());
          if (matching) {
            setCurrentUser(matching);
            saveCurrentUser(matching);
          } else {
            const newUser: UserProfile = {
              id: fbUser.uid,
              name: fbUser.displayName || fbUser.email?.split('@')[0] || 'User',
              email: fbUser.email || '',
              avatar:
                fbUser.photoURL ||
                `https://api.dicebear.com/7.x/avataaars/svg?seed=${fbUser.email || 'user'}`,
              currency: 'INR',
              createdAt: Date.now(),
            };
            const updatedUsers = [newUser, ...users.filter((u) => u.id !== newUser.id)];
            setAllUsers(updatedUsers);
            saveStoredUsers(updatedUsers);
            setCurrentUser(newUser);
            saveCurrentUser(newUser);
          }
        }
      });
      return () => unsubscribe();
    }
  }, []);

  const signInWithGoogle = async () => {
    if (isFirebaseConfigured && auth && googleProvider) {
      try {
        const result = await signInWithPopup(auth, googleProvider);
        const fbUser = result.user;
        const newUser: UserProfile = {
          id: fbUser.uid,
          name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Google User',
          email: fbUser.email || '',
          avatar:
            fbUser.photoURL ||
            `https://api.dicebear.com/7.x/avataaars/svg?seed=${fbUser.email || 'user'}`,
          currency: 'INR',
          createdAt: Date.now(),
        };

        const updatedUsers = [newUser, ...allUsers.filter((u) => u.id !== newUser.id)];
        setAllUsers(updatedUsers);
        saveStoredUsers(updatedUsers);
        setCurrentUser(newUser);
        saveCurrentUser(newUser);
      } catch (err: any) {
        console.error('Google Sign-In Error:', err);
        alert('Google Sign-In failed or was closed. You can continue using demo mode!');
      }
    } else {
      // Demo Google Sign-In Simulation
      const simulatedGoogleUser: UserProfile = {
        id: `google_${Date.now()}`,
        name: 'Dhruv (Gmail Sign-In)',
        email: 'dhruv.google@gmail.com',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
        currency: 'INR',
        upiId: 'dhruv@okaxis',
        createdAt: Date.now(),
      };
      const updatedUsers = [simulatedGoogleUser, ...allUsers];
      setAllUsers(updatedUsers);
      saveStoredUsers(updatedUsers);
      setCurrentUser(simulatedGoogleUser);
      saveCurrentUser(simulatedGoogleUser);
    }
  };

  const switchUser = (userId: string) => {
    const found = allUsers.find((u) => u.id === userId);
    if (found) {
      setCurrentUser(found);
      saveCurrentUser(found);
    }
  };

  const updateProfile = (updated: Partial<UserProfile>) => {
    const updatedUser = { ...currentUser, ...updated };
    setCurrentUser(updatedUser);
    saveCurrentUser(updatedUser);

    const updatedList = allUsers.map((u) => (u.id === updatedUser.id ? updatedUser : u));
    setAllUsers(updatedList);
    saveStoredUsers(updatedList);
  };

  const addNewUser = (name: string, email: string): UserProfile => {
    const colors = ['#10B981', '#3B82F6', '#EC4899', '#8B5CF6', '#F59E0B', '#06B6D4'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    const id = `user_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const avatar = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}&backgroundColor=${randomColor.replace('#', '')}`;

    const newUser: UserProfile = {
      id,
      name,
      email,
      avatar,
      currency: currentUser.currency || 'INR',
      createdAt: Date.now(),
    };

    const updated = [...allUsers, newUser];
    setAllUsers(updated);
    saveStoredUsers(updated);
    return newUser;
  };

  const signOut = async () => {
    if (isFirebaseConfigured && auth) {
      await fbSignOut(auth);
    }
    // Default to first demo user
    setCurrentUser(DEMO_USERS[0]);
    saveCurrentUser(DEMO_USERS[0]);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        allUsers,
        isGoogleAuthEnabled: isFirebaseConfigured,
        isLoading,
        signInWithGoogle,
        switchUser,
        updateProfile,
        signOut,
        addNewUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
