'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Group, Expense, ActivityItem, GroupMember } from '@/lib/types';
import {
  loadStoredGroups,
  saveStoredGroups,
  loadStoredExpenses,
  saveStoredExpenses,
  loadStoredActivities,
  saveStoredActivities,
  syncGroupToCloud,
  syncExpenseToCloud,
  deleteExpenseFromCloud,
} from '@/lib/storage';
import { useAuth } from './AuthContext';
import { calculateUserFinancials } from '@/lib/debt-simplifier';

interface AppContextType {
  groups: Group[];
  expenses: Expense[];
  activities: ActivityItem[];
  selectedCurrency: string;
  setSelectedCurrency: (currency: string) => void;
  createGroup: (data: {
    name: string;
    type: Group['type'];
    emoji: string;
    currency: string;
    members: GroupMember[];
    coverImage?: string;
  }) => Group;
  updateGroup: (group: Group) => void;
  deleteGroup: (groupId: string) => void;
  addMemberToGroup: (groupId: string, member: GroupMember) => void;
  toggleGroupSimplifyDebts: (groupId: string) => void;
  addExpense: (expenseData: Omit<Expense, 'id' | 'createdAt' | 'createdBy'>) => Expense;
  updateExpense: (expense: Expense) => void;
  deleteExpense: (expenseId: string) => void;
  recordSettlement: (data: {
    groupId: string;
    fromId: string;
    toId: string;
    amount: number;
    method: 'cash' | 'upi' | 'paypal' | 'bank' | 'other';
    notes?: string;
  }) => Expense;
  getGroup: (groupId: string) => Group | undefined;
  getGroupExpenses: (groupId: string) => Expense[];
  getGroupMembers: (groupId: string) => GroupMember[];
  resetAllData: () => void;
  financials: ReturnType<typeof calculateUserFinancials>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const { currentUser } = useAuth();
  const uid = currentUser?.id ?? '';

  const [groups, setGroups] = useState<Group[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [selectedCurrency, setSelectedCurrency] = useState<string>('INR');

  // Reload all data whenever the logged-in user changes (different Google account)
  useEffect(() => {
    if (!uid) {
      setGroups([]);
      setExpenses([]);
      setActivities([]);
      return;
    }
    setGroups(loadStoredGroups(uid));
    setExpenses(loadStoredExpenses(uid));
    setActivities(loadStoredActivities(uid));
    if (currentUser?.currency) setSelectedCurrency(currentUser.currency);
  }, [uid]); // eslint-disable-line react-hooks/exhaustive-deps

  const updateGroupsState = useCallback(
    (newGroups: Group[]) => {
      setGroups(newGroups);
      if (uid) saveStoredGroups(uid, newGroups);
    },
    [uid]
  );

  const updateExpensesState = useCallback(
    (newExpenses: Expense[]) => {
      setExpenses(newExpenses);
      if (uid) saveStoredExpenses(uid, newExpenses);
    },
    [uid]
  );

  const logActivity = useCallback(
    (
      type: ActivityItem['type'],
      description: string,
      groupId?: string,
      groupName?: string,
      amount?: number,
      currency?: string
    ) => {
      if (!currentUser) return;
      const newActivity: ActivityItem = {
        id: `act_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        groupId,
        groupName,
        userId: currentUser.id,
        userName: currentUser.name,
        userAvatar: currentUser.avatar,
        type,
        description,
        amount,
        currency: currency || selectedCurrency,
        createdAt: Date.now(),
      };
      setActivities((prev) => {
        const next = [newActivity, ...prev];
        if (uid) saveStoredActivities(uid, next);
        return next;
      });
    },
    [currentUser, selectedCurrency, uid]
  );

  const createGroup = useCallback(
    (data: {
      name: string;
      type: Group['type'];
      emoji: string;
      currency: string;
      members: GroupMember[];
      coverImage?: string;
    }): Group => {
      if (!currentUser) throw new Error('Must be signed in to create a group');
      const hasCurrentUser = data.members.some((m) => m.id === currentUser.id);
      const members = hasCurrentUser
        ? data.members
        : [
            {
              id: currentUser.id,
              name: `${currentUser.name} (You)`,
              email: currentUser.email,
              avatar: currentUser.avatar,
              color: '#10B981',
            },
            ...data.members,
          ];

      const newGroup: Group = {
        id: `group_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        name: data.name,
        type: data.type,
        emoji: data.emoji || '🏖️',
        currency: data.currency || selectedCurrency,
        createdBy: currentUser.id,
        members,
        simplifyDebts: true,
        coverImage: data.coverImage,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      const updated = [newGroup, ...groups];
      updateGroupsState(updated);
      syncGroupToCloud(newGroup, uid);
      logActivity('group_created', `created the group "${newGroup.name}"`, newGroup.id, newGroup.name);
      return newGroup;
    },
    [currentUser, groups, selectedCurrency, updateGroupsState, logActivity, uid]
  );

  const updateGroup = useCallback(
    (group: Group) => {
      const updated = groups.map((g) => (g.id === group.id ? { ...group, updatedAt: Date.now() } : g));
      updateGroupsState(updated);
      syncGroupToCloud(group, uid);
    },
    [groups, updateGroupsState, uid]
  );

  const deleteGroup = useCallback(
    (groupId: string) => {
      const groupToDelete = groups.find((g) => g.id === groupId);
      updateGroupsState(groups.filter((g) => g.id !== groupId));
      updateExpensesState(expenses.filter((e) => e.groupId !== groupId));
      if (groupToDelete) {
        logActivity('group_created', `deleted group "${groupToDelete.name}"`);
      }
    },
    [groups, expenses, updateGroupsState, updateExpensesState, logActivity]
  );

  const addMemberToGroup = useCallback(
    (groupId: string, member: GroupMember) => {
      const group = groups.find((g) => g.id === groupId);
      if (!group || group.members.some((m) => m.id === member.id)) return;
      const updatedGroup: Group = {
        ...group,
        members: [...group.members, member],
        updatedAt: Date.now(),
      };
      updateGroup(updatedGroup);
      logActivity('member_added', `added ${member.name} to "${group.name}"`, group.id, group.name);
    },
    [groups, updateGroup, logActivity]
  );

  const toggleGroupSimplifyDebts = useCallback(
    (groupId: string) => {
      const group = groups.find((g) => g.id === groupId);
      if (!group) return;
      updateGroup({ ...group, simplifyDebts: !group.simplifyDebts });
    },
    [groups, updateGroup]
  );

  const addExpense = useCallback(
    (expenseData: Omit<Expense, 'id' | 'createdAt' | 'createdBy'>): Expense => {
      if (!currentUser) throw new Error('Must be signed in to add an expense');
      const newExpense: Expense = {
        ...expenseData,
        id: `exp_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        createdAt: Date.now(),
        createdBy: currentUser.id,
      };
      const updated = [newExpense, ...expenses];
      updateExpensesState(updated);
      syncExpenseToCloud(newExpense, uid);
      const group = groups.find((g) => g.id === newExpense.groupId);
      logActivity(
        'expense_added',
        `added "${newExpense.title}" (${newExpense.currency} ${newExpense.amount.toLocaleString()})`,
        newExpense.groupId,
        group?.name,
        newExpense.amount,
        newExpense.currency
      );
      return newExpense;
    },
    [currentUser, expenses, groups, updateExpensesState, logActivity, uid]
  );

  const updateExpense = useCallback(
    (expense: Expense) => {
      const updated = expenses.map((e) => (e.id === expense.id ? expense : e));
      updateExpensesState(updated);
      syncExpenseToCloud(expense, uid);
      const group = groups.find((g) => g.id === expense.groupId);
      logActivity('expense_updated', `updated "${expense.title}"`, expense.groupId, group?.name, expense.amount, expense.currency);
    },
    [expenses, groups, updateExpensesState, logActivity, uid]
  );

  const deleteExpense = useCallback(
    (expenseId: string) => {
      const expense = expenses.find((e) => e.id === expenseId);
      updateExpensesState(expenses.filter((e) => e.id !== expenseId));
      deleteExpenseFromCloud(expenseId, uid);
      if (expense) {
        const group = groups.find((g) => g.id === expense.groupId);
        logActivity('expense_deleted', `deleted "${expense.title}"`, expense.groupId, group?.name);
      }
    },
    [expenses, groups, updateExpensesState, logActivity, uid]
  );

  const recordSettlement = useCallback(
    (data: {
      groupId: string;
      fromId: string;
      toId: string;
      amount: number;
      method: 'cash' | 'upi' | 'paypal' | 'bank' | 'other';
      notes?: string;
    }): Expense => {
      if (!currentUser) throw new Error('Must be signed in');
      const group = groups.find((g) => g.id === data.groupId);
      const fromName = group?.members.find((m) => m.id === data.fromId)?.name?.replace(' (You)', '') || 'Someone';
      const toName = group?.members.find((m) => m.id === data.toId)?.name?.replace(' (You)', '') || 'Someone';

      const settlementExpense: Expense = {
        id: `settle_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        groupId: data.groupId,
        title: `${fromName} paid ${toName}`,
        amount: data.amount,
        currency: group?.currency || selectedCurrency,
        category: 'general',
        date: new Date().toISOString(),
        paidBy: data.fromId,
        splitType: 'equal',
        splits: [],
        notes: data.notes || `Settlement via ${data.method.toUpperCase()}`,
        createdAt: Date.now(),
        createdBy: currentUser.id,
        isSettlement: true,
        settlementDetails: { from: data.fromId, to: data.toId, amount: data.amount, method: data.method },
      };

      updateExpensesState([settlementExpense, ...expenses]);
      syncExpenseToCloud(settlementExpense, uid);
      logActivity(
        'settlement_recorded',
        `paid ${group?.currency || selectedCurrency} ${data.amount.toLocaleString()} to ${toName} (${data.method.toUpperCase()})`,
        data.groupId,
        group?.name,
        data.amount,
        group?.currency || selectedCurrency
      );
      return settlementExpense;
    },
    [groups, selectedCurrency, currentUser, expenses, updateExpensesState, logActivity, uid]
  );

  const getGroup = useCallback((groupId: string) => groups.find((g) => g.id === groupId), [groups]);
  const getGroupExpenses = useCallback(
    (groupId: string) => expenses.filter((e) => e.groupId === groupId).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [expenses]
  );
  const getGroupMembers = useCallback((groupId: string) => groups.find((g) => g.id === groupId)?.members || [], [groups]);

  const resetAllData = useCallback(() => {
    if (!uid) return;
    saveStoredGroups(uid, []);
    saveStoredExpenses(uid, []);
    saveStoredActivities(uid, []);
    setGroups([]);
    setExpenses([]);
    setActivities([]);
  }, [uid]);

  const expensesByGroup: Record<string, Expense[]> = {};
  groups.forEach((g) => { expensesByGroup[g.id] = expenses.filter((e) => e.groupId === g.id); });
  const financials = calculateUserFinancials(uid, groups, expensesByGroup);

  return (
    <AppContext.Provider
      value={{
        groups,
        expenses,
        activities,
        selectedCurrency,
        setSelectedCurrency,
        createGroup,
        updateGroup,
        deleteGroup,
        addMemberToGroup,
        toggleGroupSimplifyDebts,
        addExpense,
        updateExpense,
        deleteExpense,
        recordSettlement,
        getGroup,
        getGroupExpenses,
        getGroupMembers,
        resetAllData,
        financials,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
}
