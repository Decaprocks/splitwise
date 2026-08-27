export type SplitType = 'equal' | 'exact' | 'percentage' | 'shares';

export type ExpenseCategory =
  | 'food'
  | 'drinks'
  | 'transport'
  | 'lodging'
  | 'flights'
  | 'groceries'
  | 'entertainment'
  | 'shopping'
  | 'utilities'
  | 'general';

export type GroupType = 'trip' | 'home' | 'couple' | 'event' | 'other';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  currency: string;
  upiId?: string;
  phone?: string;
  createdAt: number;
}

export interface GroupMember {
  id: string;
  name: string;
  email: string;
  avatar: string;
  color: string;
}

export interface SplitDetail {
  userId: string;
  amount: number;
  percentage?: number;
  shares?: number;
  isPaid?: boolean;
}

export interface Expense {
  id: string;
  groupId: string;
  title: string;
  amount: number;
  currency: string;
  category: ExpenseCategory;
  date: string;
  paidBy: string; // userId
  splitType: SplitType;
  splits: SplitDetail[];
  notes?: string;
  receiptUrl?: string;
  createdAt: number;
  createdBy: string;
  isSettlement?: boolean;
  settlementDetails?: {
    from: string;
    to: string;
    amount: number;
    method: 'cash' | 'upi' | 'paypal' | 'bank' | 'other';
  };
  memberIds: string[]; // For global firestore querying
}

export interface Group {
  id: string;
  name: string;
  type: GroupType;
  emoji: string;
  currency: string;
  createdBy: string;
  members: GroupMember[];
  simplifyDebts: boolean;
  createdAt: number;
  updatedAt: number;
  coverImage?: string;
  inviteCode: string;
  memberIds: string[]; // For global firestore querying
}

export interface DebtItem {
  from: GroupMember;
  to: GroupMember;
  amount: number;
}

export interface MemberBalance {
  member: GroupMember;
  netBalance: number; // positive = owed, negative = owes
  totalPaid: number;
  totalShare: number;
}

export interface ActivityItem {
  id: string;
  groupId?: string;
  groupName?: string;
  userId: string;
  userName: string;
  userAvatar: string;
  type:
    | 'expense_added'
    | 'expense_updated'
    | 'expense_deleted'
    | 'settlement_recorded'
    | 'group_created'
    | 'member_added';
  description: string;
  amount?: number;
  currency?: string;
  createdAt: number;
  memberIds: string[]; // For global firestore querying
}
