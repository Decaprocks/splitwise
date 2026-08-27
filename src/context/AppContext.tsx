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
  resetToDemoData,
  syncGroupToCloud,
  syncExpenseToCloud,
  deleteExpenseFromCloud,
} from '@/lib/storage';
import { useAuth } from './AuthContext';
import { calculateUserFinancials, simplifyDebts, calculateMemberBalances } from '@/lib/debt-simplifier';

interface AppContextType {
  groups: Group[];
  expenses: Expense[];
  activities: ActivityItem[];
  selectedCurrency: string;
  setSelectedCurrency: (currency: string) => void;
  // Group actions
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
  // Expense actions
  addExpense: (expenseData: Omit<Expense, 'id' | 'createdAt' | 'createdBy'>) => Expense;
  updateExpense: (expense: Expense) => void;
  deleteExpense: (expenseId: string) => void;
  // Settle up action
  recordSettlement: (data: {
    groupId: string;
    fromId: string;
    toId: string;
    amount: number;
    method: 'cash' | 'upi' | 'paypal' | 'bank' | 'other';
    notes?: string;
  }) => Expense;
  // Query helpers
  getGroup: (groupId: string) => Group | undefined;
  getGroupExpenses: (groupId: string) => Expense[];
  getGroupMembers: (groupId: string) => GroupMember[];
  resetAllData: () => void;
  // Financial summaries
  financials: ReturnType<typeof calculateUserFinancials>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const { currentUser } = useAuth();
  const [groups, setGroups] = useState<Group[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [selectedCurrency, setSelectedCurrency] = useState<string>('INR');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const storedGroups = loadStoredGroups();
    const storedExpenses = loadStoredExpenses();
    const storedActivities = loadStoredActivities();
    setGroups(storedGroups);
    setExpenses(storedExpenses);
    setActivities(storedActivities);
    if (currentUser?.currency) {
      setSelectedCurrency(currentUser.currency);
    }
    setIsLoaded(true);
  }, [currentUser]);

  // Save changes
  const updateGroupsState = useCallback((newGroups: Group[]) => {
    setGroups(newGroups);
    saveStoredGroups(newGroups);
  }, []);

  const updateExpensesState = useCallback((newExpenses: Expense[]) => {
    setExpenses(newExpenses);
    saveStoredExpenses(newExpenses);
  }, []);

  const updateActivitiesState = useCallback((newActivities: ActivityItem[]) => {
    setActivities(newActivities);
    saveStoredActivities(newActivities);
  }, []);

  const logActivity = useCallback(
    (
      type: ActivityItem['type'],
      description: string,
      groupId?: string,
      groupName?: string,
      amount?: number,
      currency?: string
    ) => {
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
        saveStoredActivities(next);
        return next;
      });
    },
    [currentUser, selectedCurrency]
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
      // Ensure current user is in members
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
      syncGroupToCloud(newGroup);
      logActivity('group_created', `created the group "${newGroup.name}"`, newGroup.id, newGroup.name);
      return newGroup;
    },
    [currentUser, groups, selectedCurrency, updateGroupsState, logActivity]
  );

  const updateGroup = useCallback(
    (group: Group) => {
      const updated = groups.map((g) => (g.id === group.id ? { ...group, updatedAt: Date.now() } : g));
      updateGroupsState(updated);
      syncGroupToCloud(group);
    },
    [groups, updateGroupsState]
  );

  const deleteGroup = useCallback(
    (groupId: string) => {
      const groupToDelete = groups.find((g) => g.id === groupId);
      const updatedGroups = groups.filter((g) => g.id !== groupId);
      const updatedExpenses = expenses.filter((e) => e.groupId !== groupId);
      updateGroupsState(updatedGroups);
      updateExpensesState(updatedExpenses);

      if (groupToDelete) {
        logActivity('group_created', `deleted group "${groupToDelete.name}"`);
      }
    },
    [groups, expenses, updateGroupsState, updateExpensesState, logActivity]
  );

  const addMemberToGroup = useCallback(
    (groupId: string, member: GroupMember) => {
      const group = groups.find((g) => g.id === groupId);
      if (!group) return;
      if (group.members.some((m) => m.id === member.id)) return;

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
      updateGroup({
        ...group,
        simplifyDebts: !group.simplifyDebts,
      });
    },
    [groups, updateGroup]
  );

  const addExpense = useCallback(
    (expenseData: Omit<Expense, 'id' | 'createdAt' | 'createdBy'>): Expense => {
      const newExpense: Expense = {
        ...expenseData,
        id: `exp_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        createdAt: Date.now(),
        createdBy: currentUser.id,
      };

      const updated = [newExpense, ...expenses];
      updateExpensesState(updated);
      syncExpenseToCloud(newExpense);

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
    [currentUser, expenses, groups, updateExpensesState, logActivity]
  );

  const updateExpense = useCallback(
    (expense: Expense) => {
      const updated = expenses.map((e) => (e.id === expense.id ? expense : e));
      updateExpensesState(updated);
      syncExpenseToCloud(expense);

      const group = groups.find((g) => g.id === expense.groupId);
      logActivity(
        'expense_updated',
        `updated "${expense.title}"`,
        expense.groupId,
        group?.name,
        expense.amount,
        expense.currency
      );
    },
    [expenses, groups, updateExpensesState, logActivity]
  );

  const deleteExpense = useCallback(
    (expenseId: string) => {
      const expense = expenses.find((e) => e.id === expenseId);
      const updated = expenses.filter((e) => e.id !== expenseId);
      updateExpensesState(updated);
      deleteExpenseFromCloud(expenseId);

      if (expense) {
        const group = groups.find((g) => g.id === expense.groupId);
        logActivity(
          'expense_deleted',
          `deleted "${expense.title}"`,
          expense.groupId,
          group?.name
        );
      }
    },
    [expenses, groups, updateExpensesState, logActivity]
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
      const group = groups.find((g) => g.id === data.groupId);
      const fromMember = group?.members.find((m) => m.id === data.fromId);
      const toMember = group?.members.find((m) => m.id === data.toId);

      const fromName = fromMember ? fromMember.name.replace(' (You)', '') : 'Someone';
      const toName = toMember ? toMember.name.replace(' (You)', '') : 'Someone';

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
        notes: data.notes || `Settlement payment via ${data.method.toUpperCase()}`,
        createdAt: Date.now(),
        createdBy: currentUser.id,
        isSettlement: true,
        settlementDetails: {
          from: data.fromId,
          to: data.toId,
          amount: data.amount,
          method: data.method,
        },
      };

      const updated = [settlementExpense, ...expenses];
      updateExpensesState(updated);
      syncExpenseToCloud(settlementExpense);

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
    [groups, selectedCurrency, currentUser, expenses, updateExpensesState, logActivity]
  );

  const getGroup = useCallback((groupId: string) => groups.find((g) => g.id === groupId), [groups]);

  const getGroupExpenses = useCallback(
    (groupId: string) => expenses.filter((e) => e.groupId === groupId).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [expenses]
  );

  const getGroupMembers = useCallback(
    (groupId: string) => groups.find((g) => g.id === groupId)?.members || [],
    [groups]
  );

  const resetAllData = useCallback(() => {
    resetToDemoData();
    const storedGroups = loadStoredGroups();
    const storedExpenses = loadStoredExpenses();
    const storedActivities = loadStoredActivities();
    setGroups(storedGroups);
    setExpenses(storedExpenses);
    setActivities(storedActivities);
  }, []);

  // Compute expenses by group
  const expensesByGroup: Record<string, Expense[]> = {};
  groups.forEach((g) => {
    expensesByGroup[g.id] = expenses.filter((e) => e.groupId === g.id);
  });

  const financials = calculateUserFinancials(currentUser.id, groups, expensesByGroup);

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
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
