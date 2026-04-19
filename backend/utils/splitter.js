/**
 * Splits an expense equally among members.
 * Remainder cents are distributed to the first few members to keep totals exact.
 */
const splitEqually = (totalAmount, memberIds) => {
  if (!Array.isArray(memberIds) || memberIds.length === 0) {
    return [];
  }

  const totalCents = Math.round(Number(totalAmount) * 100);
  const base = Math.floor(totalCents / memberIds.length);
  const remainder = totalCents % memberIds.length;

  return memberIds.map((userId, index) => ({
    userId,
    amount: (base + (index < remainder ? 1 : 0)) / 100,
  }));
};

const calculateBalances = (expenses) => {
  const balances = {};

  expenses.forEach((expense) => {
    const payerId = expense.paidBy._id
      ? expense.paidBy._id.toString()
      : expense.paidBy.toString();

    if (!balances[payerId]) balances[payerId] = 0;
    balances[payerId] += Number(expense.amount);

    expense.splits.forEach((split) => {
      const userId = split.userId._id
        ? split.userId._id.toString()
        : split.userId.toString();

      if (!balances[userId]) balances[userId] = 0;
      balances[userId] -= Number(split.amount);
    });
  });

  Object.keys(balances).forEach((key) => {
    balances[key] = parseFloat(balances[key].toFixed(2));
  });

  return balances;
};

const optimizeTransactions = (balances) => {
  const transactions = [];
  const creditors = [];
  const debtors = [];

  Object.entries(balances).forEach(([userId, amount]) => {
    const rounded = parseFloat(amount.toFixed(2));
    if (rounded > 0) creditors.push({ userId, amount: rounded });
    else if (rounded < 0) debtors.push({ userId, amount: Math.abs(rounded) });
  });

  creditors.sort((a, b) => b.amount - a.amount);
  debtors.sort((a, b) => b.amount - a.amount);

  let i = 0;
  let j = 0;

  while (i < creditors.length && j < debtors.length) {
    const creditor = creditors[i];
    const debtor = debtors[j];
    const settleAmount = Math.min(creditor.amount, debtor.amount);

    if (settleAmount > 0.009) {
      transactions.push({
        from: debtor.userId,
        to: creditor.userId,
        amount: parseFloat(settleAmount.toFixed(2)),
      });
    }

    creditor.amount = parseFloat((creditor.amount - settleAmount).toFixed(2));
    debtor.amount = parseFloat((debtor.amount - settleAmount).toFixed(2));

    if (creditor.amount <= 0.009) i += 1;
    if (debtor.amount <= 0.009) j += 1;
  }

  return transactions;
};

const getSettlementTransactions = (expenses) => {
  const balances = calculateBalances(expenses);
  return optimizeTransactions(balances);
};

module.exports = {
  splitEqually,
  calculateBalances,
  optimizeTransactions,
  getSettlementTransactions,
};
