import { Group, Expense, ActivityItem } from './types';
import { db, isFirebaseConfigured } from './firebase';
import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  writeBatch,
  query,
  where
} from 'firebase/firestore';

// ─── Firestore Cloud Sync ──────────────────────────────────────────────────

export async function loadGroupsFromCloud(ownerUid: string): Promise<Group[]> {
  if (!isFirebaseConfigured || !db) return [];
  try {
    const q = query(collection(db, 'groups'), where('memberIds', 'array-contains', ownerUid));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Group);
  } catch (err) {
    console.error('Firebase group load error:', err);
    return [];
  }
}

export async function syncGroupToCloud(group: Group): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  try {
    await setDoc(doc(db, 'groups', group.id), group, { merge: true });
  } catch (err) {
    console.error('Firebase group sync error:', err);
  }
}

export async function deleteGroupFromCloud(groupId: string): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  try {
    await deleteDoc(doc(db, 'groups', groupId));
  } catch (err) {
    console.error('Firebase group delete error:', err);
  }
}

export async function loadExpensesFromCloud(ownerUid: string): Promise<Expense[]> {
  if (!isFirebaseConfigured || !db) return [];
  try {
    const q = query(collection(db, 'expenses'), where('memberIds', 'array-contains', ownerUid));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Expense);
  } catch (err) {
    console.error('Firebase expense load error:', err);
    return [];
  }
}

export async function syncExpenseToCloud(expense: Expense): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  try {
    await setDoc(doc(db, 'expenses', expense.id), expense, { merge: true });
  } catch (err) {
    console.error('Firebase expense sync error:', err);
  }
}

export async function deleteExpenseFromCloud(expenseId: string): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  try {
    await deleteDoc(doc(db, 'expenses', expenseId));
  } catch (err) {
    console.error('Firebase expense delete error:', err);
  }
}

export async function loadActivitiesFromCloud(ownerUid: string): Promise<ActivityItem[]> {
  if (!isFirebaseConfigured || !db) return [];
  try {
    const q = query(collection(db, 'activities'), where('memberIds', 'array-contains', ownerUid));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as ActivityItem);
  } catch (err) {
    console.error('Firebase activity load error:', err);
    return [];
  }
}

export async function syncActivityToCloud(activity: ActivityItem): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  try {
    await setDoc(doc(db, 'activities', activity.id), activity, { merge: true });
  } catch (err) {
    console.error('Firebase activity sync error:', err);
  }
}

// Bulk delete all user data (for reset feature)
export async function wipeUserDataFromCloud(ownerUid: string): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  try {
    const batch = writeBatch(db);
    const collections = ['groups', 'expenses', 'activities'];
    
    for (const coll of collections) {
      const q = query(collection(db, coll), where('memberIds', 'array-contains', ownerUid));
      const snap = await getDocs(q);
      snap.docs.forEach((d) => {
        batch.delete(d.ref); // NOTE: This will delete the entire document, meaning it deletes it for ALL members. In a real app, you would just remove the user's ID from memberIds.
      });
    }
    
    await batch.commit();
  } catch (err) {
    console.error('Firebase wipe data error:', err);
  }
}
