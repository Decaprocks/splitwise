import { ExpenseCategory, GroupType } from './types';

export interface CategoryInfo {
  id: ExpenseCategory;
  name: string;
  iconName: string;
  color: string;
  bgLight: string;
  bgDark: string;
}

export const CATEGORIES: Record<ExpenseCategory, CategoryInfo> = {
  food: {
    id: 'food',
    name: 'Food & Dining',
    iconName: 'Utensils',
    color: '#EF4444',
    bgLight: 'bg-red-50 text-red-600 border-red-100',
    bgDark: 'dark:bg-red-950/40 dark:text-red-400 dark:border-red-900/50',
  },
  drinks: {
    id: 'drinks',
    name: 'Drinks & Party',
    iconName: 'Wine',
    color: '#8B5CF6',
    bgLight: 'bg-purple-50 text-purple-600 border-purple-100',
    bgDark: 'dark:bg-purple-950/40 dark:text-purple-400 dark:border-purple-900/50',
  },
  transport: {
    id: 'transport',
    name: 'Transport & Cab',
    iconName: 'Car',
    color: '#3B82F6',
    bgLight: 'bg-blue-50 text-blue-600 border-blue-100',
    bgDark: 'dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-900/50',
  },
  lodging: {
    id: 'lodging',
    name: 'Stay & Hotel',
    iconName: 'Hotel',
    color: '#10B981',
    bgLight: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    bgDark: 'dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-900/50',
  },
  flights: {
    id: 'flights',
    name: 'Flights & Transit',
    iconName: 'Plane',
    color: '#06B6D4',
    bgLight: 'bg-cyan-50 text-cyan-600 border-cyan-100',
    bgDark: 'dark:bg-cyan-950/40 dark:text-cyan-400 dark:border-cyan-900/50',
  },
  groceries: {
    id: 'groceries',
    name: 'Groceries & Mart',
    iconName: 'ShoppingBasket',
    color: '#F59E0B',
    bgLight: 'bg-amber-50 text-amber-600 border-amber-100',
    bgDark: 'dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-900/50',
  },
  entertainment: {
    id: 'entertainment',
    name: 'Entertainment',
    iconName: 'Ticket',
    color: '#EC4899',
    bgLight: 'bg-pink-50 text-pink-600 border-pink-100',
    bgDark: 'dark:bg-pink-950/40 dark:text-pink-400 dark:border-pink-900/50',
  },
  shopping: {
    id: 'shopping',
    name: 'Shopping & Gear',
    iconName: 'ShoppingBag',
    color: '#6366F1',
    bgLight: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    bgDark: 'dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-900/50',
  },
  utilities: {
    id: 'utilities',
    name: 'Bills & Utilities',
    iconName: 'Zap',
    color: '#14B8A6',
    bgLight: 'bg-teal-50 text-teal-600 border-teal-100',
    bgDark: 'dark:bg-teal-950/40 dark:text-teal-400 dark:border-teal-900/50',
  },
  general: {
    id: 'general',
    name: 'General / Other',
    iconName: 'Receipt',
    color: '#64748B',
    bgLight: 'bg-slate-50 text-slate-600 border-slate-100',
    bgDark: 'dark:bg-slate-900/60 dark:text-slate-400 dark:border-slate-800',
  },
};

export const GROUP_TYPES: Record<GroupType, { name: string; emoji: string; desc: string }> = {
  trip: { name: 'Trip / Vacation', emoji: '🏖️', desc: 'Flights, hotels, food, road trips' },
  home: { name: 'Flat / Home', emoji: '🏠', desc: 'Rent, groceries, maid, electricity bills' },
  couple: { name: 'Couple / Partner', emoji: '💑', desc: 'Dinners, movies, dates, shared life' },
  event: { name: 'Party / Event', emoji: '🎉', desc: 'Birthdays, concerts, festivals' },
  other: { name: 'Project / Other', emoji: '💼', desc: 'Work outings, office lunches, collabs' },
};
