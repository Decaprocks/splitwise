import { Group, Expense, ActivityItem } from './types';
import { db, isFirebaseConfigured } from './firebase';
import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  query,
  where,
} from 'firebase/firestore';

// Storage keys are now namespaced per user UID so different Google accounts
// on the same device never see each other's data.
function keys(uid: string) {
  return {
    GROUPS: `sw_groups_${uid}`,
    EXPENSES: `sw_expenses_${uid}`,
    ACTIVITIES: `sw_activities_${uid}`,
  };
}

function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

function readLS<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLS(key: string, value: unknown): void {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('localStorage write error:', e);
  }
}

// ─── Groups ────────────────────────────────────────────────────────────────

export function loadStoredGroups(uid: string): Group[] {
  return readLS<Group[]>(keys(uid).GROUPS, []);
}

export function saveStoredGroups(uid: string, groups: Group[]): void {
  writeLS(keys(uid).GROUPS, groups);
}

// ─── Expenses ──────────────────────────────────────────────────────────────

export function loadStoredExpenses(uid: string): Expense[] {
  return readLS<Expense[]>(keys(uid).EXPENSES, []);
}

export function saveStoredExpenses(uid: string, expenses: Expense[]): void {
  writeLS(keys(uid).EXPENSES, expenses);
}

// ─── Activities ────────────────────────────────────────────────────────────

export function loadStoredActivities(uid: string): ActivityItem[] {
  return readLS<ActivityItem[]>(keys(uid).ACTIVITIES, []);
}

export function saveStoredActivities(uid: string, activities: ActivityItem[]): void {
  writeLS(keys(uid).ACTIVITIES, activities);
}

// ─── Firestore Cloud Sync ──────────────────────────────────────────────────

export async function syncGroupToCloud(group: Group, ownerUid: string): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  try {
    await setDoc(doc(db, 'users', ownerUid, 'groups', group.id), group, { merge: true });
  } catch (err) {
    console.error('Firebase group sync error:', err);
  }
}

export async function syncExpenseToCloud(expense: Expense, ownerUid: string): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  try {
    await setDoc(doc(db, 'users', ownerUid, 'expenses', expense.id), expense, { merge: true });
  } catch (err) {
    console.error('Firebase expense sync error:', err);
  }
}

export async function deleteExpenseFromCloud(expenseId: string, ownerUid: string): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  try {
    await deleteDoc(doc(db, 'users', ownerUid, 'expenses', expenseId));
  } catch (err) {
    console.error('Firebase expense delete error:', err);
  }
}

export async function loadGroupsFromCloud(ownerUid: string): Promise<Group[]> {
  if (!isFirebaseConfigured || !db) return [];
  try {
    const snap = await getDocs(collection(db, 'users', ownerUid, 'groups'));
    return snap.docs.map((d) => d.data() as Group);
  } catch {
    return [];
  }
}

export async function loadExpensesFromCloud(ownerUid: string): Promise<Expense[]> {
  if (!isFirebaseConfigured || !db) return [];
  try {
    const snap = await getDocs(collection(db, 'users', ownerUid, 'expenses'));
    return snap.docs.map((d) => d.data() as Expense);
  } catch {
    return [];
  }
}
