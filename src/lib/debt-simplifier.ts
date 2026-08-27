import { GroupMember, Expense, DebtItem, MemberBalance, Group } from './types';

/**
 * Calculates net balances, total paid, and total share for each member in a group.
 */
export function calculateMemberBalances(
  members: GroupMember[],
  expenses: Expense[]
): MemberBalance[] {
  const balanceMap = new Map<
    string,
    { net: number; totalPaid: number; totalShare: number; member: GroupMember }
  >();

  // Initialize for all members
  members.forEach((member) => {
    balanceMap.set(member.id, {
      net: 0,
      totalPaid: 0,
      totalShare: 0,
      member,
    });
  });

  // Process all expenses
  expenses.forEach((expense) => {
    if (expense.isSettlement && expense.settlementDetails) {
      const { from, to, amount } = expense.settlementDetails;
      const fromEntry = balanceMap.get(from);
      const toEntry = balanceMap.get(to);

      if (fromEntry) {
        fromEntry.net += amount;
        fromEntry.totalPaid += amount;
      }
      if (toEntry) {
        toEntry.net -= amount;
        toEntry.totalShare += amount;
      }
      return;
    }

    // Regular expense
    const payerEntry = balanceMap.get(expense.paidBy);
    if (payerEntry) {
      payerEntry.net += expense.amount;
      payerEntry.totalPaid += expense.amount;
    }

    // Distribute shares
    expense.splits.forEach((split) => {
      const splitEntry = balanceMap.get(split.userId);
      if (splitEntry) {
        splitEntry.net -= split.amount;
        splitEntry.totalShare += split.amount;
      }
    });
  });

  return Array.from(balanceMap.values()).map((item) => ({
    member: item.member,
    netBalance: Math.round(item.net * 100) / 100,
    totalPaid: Math.round(item.totalPaid * 100) / 100,
    totalShare: Math.round(item.totalShare * 100) / 100,
  }));
}

/**
 * Debt Simplification Algorithm:
 * Minimizes the total number of transactions required to settle all debts in a group.
 * Uses greedy bipartite matching on net balances.
 */
export function simplifyDebts(
  members: GroupMember[],
  expenses: Expense[]
): DebtItem[] {
  const balances = calculateMemberBalances(members, expenses);
  const memberLookup = new Map(members.map((m) => [m.id, m]));

  interface AccountBalance {
    id: string;
    amount: number;
  }

  const debtors: AccountBalance[] = [];
  const creditors: AccountBalance[] = [];

  balances.forEach((b) => {
    const val = Math.round(b.netBalance * 100) / 100;
    if (val < -0.01) {
      debtors.push({ id: b.member.id, amount: Math.abs(val) });
    } else if (val > 0.01) {
      creditors.push({ id: b.member.id, amount: val });
    }
  });

  // Sort descending by magnitude
  debtors.sort((a, b) => b.amount - a.amount);
  creditors.sort((a, b) => b.amount - a.amount);

  const transactions: DebtItem[] = [];

  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];

    const settledAmount = Math.min(debtor.amount, creditor.amount);
    const roundedSettled = Math.round(settledAmount * 100) / 100;

    if (roundedSettled > 0.01) {
      const fromMember = memberLookup.get(debtor.id);
      const toMember = memberLookup.get(creditor.id);

      if (fromMember && toMember) {
        transactions.push({
          from: fromMember,
          to: toMember,
          amount: roundedSettled,
        });
      }
    }

    debtor.amount = Math.round((debtor.amount - settledAmount) * 100) / 100;
    creditor.amount = Math.round((creditor.amount - settledAmount) * 100) / 100;

    if (debtor.amount <= 0.01) i++;
    if (creditor.amount <= 0.01) j++;
  }

  return transactions;
}

/**
 * Calculates raw pairwise debts (when simplify debts is off)
 */
export function calculatePairwiseDebts(
  members: GroupMember[],
  expenses: Expense[]
): DebtItem[] {
  const memberLookup = new Map(members.map((m) => [m.id, m]));
  // pairMap: "userA->userB" amount userA owes userB
  const pairwise = new Map<string, number>();

  const getKey = (from: string, to: string) => `${from}__${to}`;

  expenses.forEach((expense) => {
    if (expense.isSettlement && expense.settlementDetails) {
      const { from, to, amount } = expense.settlementDetails;
      // Settling reduces what `from` owes `to`
      const key = getKey(from, to);
      pairwise.set(key, (pairwise.get(key) || 0) - amount);
      return;
    }

    const payer = expense.paidBy;
    expense.splits.forEach((split) => {
      if (split.userId !== payer && split.amount > 0) {
        const key = getKey(split.userId, payer);
        pairwise.set(key, (pairwise.get(key) || 0) + split.amount);
      }
    });
  });

  // Net out bilateral pairs (A owes B 100, B owes A 40 => A owes B 60)
  const processedPairs = new Set<string>();
  const results: DebtItem[] = [];

  members.forEach((m1) => {
    members.forEach((m2) => {
      if (m1.id === m2.id) return;
      const pairKey = [m1.id, m2.id].sort().join(':::');
      if (processedPairs.has(pairKey)) return;
      processedPairs.add(pairKey);

      const m1OwesM2 = pairwise.get(getKey(m1.id, m2.id)) || 0;
      const m2OwesM1 = pairwise.get(getKey(m2.id, m1.id)) || 0;
      const net = Math.round((m1OwesM2 - m2OwesM1) * 100) / 100;

      if (net > 0.01) {
        results.push({
          from: m1,
          to: m2,
          amount: net,
        });
      } else if (net < -0.01) {
        results.push({
          from: m2,
          to: m1,
          amount: Math.abs(net),
        });
      }
    });
  });

  return results;
}

/**
 * Calculates overall user financial position across all their groups
 */
export function calculateUserFinancials(
  userId: string,
  groups: Group[],
  expensesByGroup: Record<string, Expense[]>
) {
  let totalYouAreOwed = 0;
  let totalYouOwe = 0;
  const groupBalances: Record<string, number> = {};
  const friendBalances: Record<string, { member: GroupMember; net: number }> = {};

  groups.forEach((group) => {
    const groupExpenses = expensesByGroup[group.id] || [];
    const balances = calculateMemberBalances(group.members, groupExpenses);
    const userBal = balances.find((b) => b.member.id === userId);
    const net = userBal ? userBal.netBalance : 0;
    groupBalances[group.id] = net;

    // Use simplified debts to determine friend debts
    const debts = group.simplifyDebts
      ? simplifyDebts(group.members, groupExpenses)
      : calculatePairwiseDebts(group.members, groupExpenses);

    debts.forEach((debt) => {
      if (debt.to.id === userId) {
        // Someone owes current user
        totalYouAreOwed += debt.amount;
        if (!friendBalances[debt.from.id]) {
          friendBalances[debt.from.id] = { member: debt.from, net: 0 };
        }
        friendBalances[debt.from.id].net += debt.amount;
      } else if (debt.from.id === userId) {
        // Current user owes someone
        totalYouOwe += debt.amount;
        if (!friendBalances[debt.to.id]) {
          friendBalances[debt.to.id] = { member: debt.to, net: 0 };
        }
        friendBalances[debt.to.id].net -= debt.amount;
      }
    });
  });

  totalYouAreOwed = Math.round(totalYouAreOwed * 100) / 100;
  totalYouOwe = Math.round(totalYouOwe * 100) / 100;
  const netBalance = Math.round((totalYouAreOwed - totalYouOwe) * 100) / 100;

  return {
    totalYouAreOwed,
    totalYouOwe,
    netBalance,
    groupBalances,
    friendBalances: Object.values(friendBalances),
  };
}
