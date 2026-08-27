import { Group, Expense, ActivityItem, UserProfile, GroupMember } from './types';
import { INITIAL_GROUPS, INITIAL_EXPENSES, INITIAL_ACTIVITIES, DEMO_USERS } from './mock-data';
import { db, isFirebaseConfigured } from './firebase';
import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  query,
  where,
  orderBy,
} from 'firebase/firestore';

const STORAGE_KEYS = {
  GROUPS: 'splitwise_app_groups_v1',
  EXPENSES: 'splitwise_app_expenses_v1',
  ACTIVITIES: 'splitwise_app_activities_v1',
  CURRENT_USER: 'splitwise_app_current_user_v1',
  ALL_USERS: 'splitwise_app_all_users_v1',
};

// Memory fallback for SSR
let memoryGroups: Group[] = [...INITIAL_GROUPS];
let memoryExpenses: Expense[] = [...INITIAL_EXPENSES];
let memoryActivities: ActivityItem[] = [...INITIAL_ACTIVITIES];
let memoryUsers: UserProfile[] = [...DEMO_USERS];

function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

export function loadStoredGroups(): Group[] {
  if (!isBrowser()) return memoryGroups;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.GROUPS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.GROUPS, JSON.stringify(INITIAL_GROUPS));
      return INITIAL_GROUPS;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_GROUPS;
  }
}

export function saveStoredGroups(groups: Group[]): void {
  memoryGroups = groups;
  if (isBrowser()) {
    try {
      localStorage.setItem(STORAGE_KEYS.GROUPS, JSON.stringify(groups));
    } catch (e) {
      console.error('Failed to save groups to localStorage:', e);
    }
  }
}

export function loadStoredExpenses(): Expense[] {
  if (!isBrowser()) return memoryExpenses;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.EXPENSES);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(INITIAL_EXPENSES));
      return INITIAL_EXPENSES;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_EXPENSES;
  }
}

export function saveStoredExpenses(expenses: Expense[]): void {
  memoryExpenses = expenses;
  if (isBrowser()) {
    try {
      localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses));
    } catch (e) {
      console.error('Failed to save expenses to localStorage:', e);
    }
  }
}

export function loadStoredActivities(): ActivityItem[] {
  if (!isBrowser()) return memoryActivities;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ACTIVITIES);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(INITIAL_ACTIVITIES));
      return INITIAL_ACTIVITIES;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_ACTIVITIES;
  }
}

export function saveStoredActivities(activities: ActivityItem[]): void {
  memoryActivities = activities;
  if (isBrowser()) {
    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(activities));
    } catch (e) {
      console.error('Failed to save activities to localStorage:', e);
    }
  }
}

export function loadStoredUsers(): UserProfile[] {
  if (!isBrowser()) return memoryUsers;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ALL_USERS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.ALL_USERS, JSON.stringify(DEMO_USERS));
      return DEMO_USERS;
    }
    return JSON.parse(raw);
  } catch {
    return DEMO_USERS;
  }
}

export function saveStoredUsers(users: UserProfile[]): void {
  memoryUsers = users;
  if (isBrowser()) {
    try {
      localStorage.setItem(STORAGE_KEYS.ALL_USERS, JSON.stringify(users));
    } catch (e) {
      console.error('Failed to save users to localStorage:', e);
    }
  }
}

export function loadCurrentUser(): UserProfile {
  const users = loadStoredUsers();
  if (!isBrowser()) return users[0];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    if (raw) return JSON.parse(raw);
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(users[0]));
    return users[0];
  } catch {
    return users[0];
  }
}

export function saveCurrentUser(user: UserProfile): void {
  if (isBrowser()) {
    try {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    } catch (e) {
      console.error('Failed to save current user:', e);
    }
  }
}

export function resetToDemoData(): void {
  if (isBrowser()) {
    localStorage.setItem(STORAGE_KEYS.GROUPS, JSON.stringify(INITIAL_GROUPS));
    localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(INITIAL_EXPENSES));
    localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(INITIAL_ACTIVITIES));
    localStorage.setItem(STORAGE_KEYS.ALL_USERS, JSON.stringify(DEMO_USERS));
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(DEMO_USERS[0]));
  }
}

// Data operation helpers
export async function syncGroupToCloud(group: Group): Promise<void> {
  if (isFirebaseConfigured && db) {
    try {
      await setDoc(doc(db, 'groups', group.id), group, { merge: true });
    } catch (err) {
      console.error('Firebase group sync error:', err);
    }
  }
}

export async function syncExpenseToCloud(expense: Expense): Promise<void> {
  if (isFirebaseConfigured && db) {
    try {
      await setDoc(doc(db, 'expenses', expense.id), expense, { merge: true });
    } catch (err) {
      console.error('Firebase expense sync error:', err);
    }
  }
}

export async function deleteExpenseFromCloud(expenseId: string): Promise<void> {
  if (isFirebaseConfigured && db) {
    try {
      await deleteDoc(doc(db, 'expenses', expenseId));
    } catch (err) {
      console.error('Firebase expense delete error:', err);
    }
  }
}
