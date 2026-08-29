'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { UserProfile } from '@/lib/types';
import { auth, googleProvider, isFirebaseConfigured } from '@/lib/firebase';
import {
  signInWithPopup,
  signOut as fbSignOut,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  User as FirebaseUser,
} from 'firebase/auth';
import { LoginPage } from '@/components/auth/LoginPage';

interface AuthContextType {
  currentUser: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (e: string, p: string) => Promise<void>;
  signUpWithEmail: (e: string, p: string, n: string) => Promise<void>;
  updateProfile: (updated: Partial<UserProfile>) => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function firebaseUserToProfile(fbUser: FirebaseUser): UserProfile {
  return {
    id: fbUser.uid,
    name: fbUser.displayName || fbUser.email?.split('@')[0] || 'User',
    email: fbUser.email || '',
    avatar:
      fbUser.photoURL ||
      `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
        fbUser.displayName || fbUser.email || 'user'
      )}&backgroundColor=10B981`,
    currency: 'INR',
    createdAt: Date.now(),
  };
}

function loadProfileOverrides(uid: string): Partial<UserProfile> {
  try {
    const raw = localStorage.getItem(`profile_overrides_${uid}`);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveProfileOverrides(uid: string, overrides: Partial<UserProfile>) {
  try {
    localStorage.setItem(`profile_overrides_${uid}`, JSON.stringify(overrides));
  } catch {}
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSigning, setIsSigning] = useState(false);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      // If Firebase is not configured, stay on login screen with an informational message
      setIsLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (fbUser: FirebaseUser | null) => {
      if (fbUser) {
        // Merge base Firebase profile with any user-saved overrides (name, currency, etc.)
        const base = firebaseUserToProfile(fbUser);
        const overrides = loadProfileOverrides(fbUser.uid);
        setCurrentUser({ ...base, ...overrides });
      } else {
        setCurrentUser(null);
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    setAuthError(null);
    setIsSigning(true);

    if (!isFirebaseConfigured || !auth || !googleProvider) {
      setAuthError(
        'Firebase is not configured. Please add your Firebase environment variables to enable Google Sign-In.'
      );
      setIsSigning(false);
      return;
    }

    try {
      await signInWithPopup(auth, googleProvider);
      // onAuthStateChanged will handle setting currentUser automatically
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        // User closed the popup — not an error
      } else if (code === 'auth/popup-blocked') {
        setAuthError('Popup was blocked by your browser. Please allow popups for this site.');
      } else {
        setAuthError('Sign-in failed. Please try again.');
        console.error('Google Sign-In Error:', err);
      }
    } finally {
      setIsSigning(false);
    }
  };

  const signInWithEmail = async (email: string, pass: string) => {
    setAuthError(null);
    setIsSigning(true);
    if (!auth) return;
    try {
      await signInWithEmailAndPassword(auth, email, pass);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/invalid-credential' || code === 'auth/user-not-found' || code === 'auth/wrong-password') {
        setAuthError('Invalid email or password.');
      } else {
        setAuthError('Failed to sign in. Please try again.');
      }
    } finally {
      setIsSigning(false);
    }
  };

  const signUpWithEmail = async (email: string, pass: string, name: string) => {
    setAuthError(null);
    setIsSigning(true);
    if (!auth) return;
    try {
      const res = await createUserWithEmailAndPassword(auth, email, pass);
      // Save their chosen name in overrides so it's instantly available
      saveProfileOverrides(res.user.uid, { name });
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/email-already-in-use') {
        setAuthError('An account with this email already exists.');
      } else if (code === 'auth/weak-password') {
        setAuthError('Password should be at least 6 characters.');
      } else {
        setAuthError('Failed to create account. Please try again.');
      }
    } finally {
      setIsSigning(false);
    }
  };

  const updateProfile = (updated: Partial<UserProfile>) => {
    if (!currentUser) return;
    const merged = { ...currentUser, ...updated };
    setCurrentUser(merged);
    // Persist only the overrides (not the Firebase-sourced fields)
    const overrides: Partial<UserProfile> = {};
    const overridableKeys: (keyof UserProfile)[] = ['name', 'currency', 'upiId'];
    for (const key of overridableKeys) {
      if (updated[key] !== undefined) {
        // @ts-expect-error dynamic key assignment
        overrides[key] = updated[key];
      }
    }
    saveProfileOverrides(currentUser.id, { ...loadProfileOverrides(currentUser.id), ...overrides });
  };



  const signOut = async () => {
    if (isFirebaseConfigured && auth) {
      try {
        await fbSignOut(auth);
      } catch (err) {
        console.error('Sign-out error:', err);
      }
    }
    setCurrentUser(null);
  };

  const isAuthenticated = currentUser !== null;
  const pathname = usePathname();
  const router = useRouter();

  // If the user hits /join/CODE while unauthenticated, stash the path so we redirect after login
  useEffect(() => {
    if (!isLoading && !isAuthenticated && pathname.startsWith('/join/')) {
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('pendingJoinPath', pathname);
      }
    }
  }, [isLoading, isAuthenticated, pathname]);

  // After login, redirect to the stashed join path if one exists
  useEffect(() => {
    if (isAuthenticated && typeof window !== 'undefined') {
      const pendingPath = sessionStorage.getItem('pendingJoinPath');
      if (pendingPath) {
        sessionStorage.removeItem('pendingJoinPath');
        router.push(pendingPath);
      }
    }
  }, [isAuthenticated, router]);

  // Show full-screen loading spinner while Firebase resolves the session
  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
          <p className="text-sm text-slate-500">Restoring your session…</p>
        </div>
      </div>
    );
  }

  // Gate the entire app behind auth — show Login if not signed in
  if (!isAuthenticated) {
    return (
      <AuthContext.Provider
        value={{
          currentUser: null,
          isAuthenticated: false,
          isLoading: false,
          authError,
          signInWithGoogle,
          signInWithEmail,
          signUpWithEmail,
          updateProfile,
          signOut,
        }}
      >
        <LoginPage
          onGoogleSignIn={signInWithGoogle}
          onEmailSignIn={signInWithEmail}
          onEmailSignUp={signUpWithEmail}
          isLoading={isSigning}
          error={authError}
        />
      </AuthContext.Provider>
    );
  }

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated: true,
        isLoading: false,
        authError,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        updateProfile,
        signOut,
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
