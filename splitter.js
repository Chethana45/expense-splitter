/**
 * Splits an expense equally among members
 * @param {number} totalAmount - Total expense amount
 * @param {Array} memberIds - Array of user ID strings
 * @returns {Array} splits - Array of { userId, amount }
 */
const splitEqually = (totalAmount, memberIds) => {
  const perPerson = parseFloat((totalAmount / memberIds.length).toFixed(2));
  const splits = memberIds.map((userId) => ({
    userId,
    amount: perPerson,
  }));
  return splits;
};

/**
 * Calculates net balances for each user across all expenses
 * Positive balance = user is owed money
 * Negative balance = user owes money
 * @param {Array} expenses - Array of expense documents
 * @returns {Object} balances - { userId: netAmount }
 */
const calculateBalances = (expenses) => {
  const balances = {};

  expenses.forEach((expense) => {
    const payerId = expense.paidBy._id
      ? expense.paidBy._id.toString()
      : expense.paidBy.toString();

    // Payer gets credit for the full amount
    if (!balances[payerId]) balances[payerId] = 0;
    balances[payerId] += expense.amount;

    // Each person in the split owes their share
    expense.splits.forEach((split) => {
      const userId = split.userId._id
        ? split.userId._id.toString()
        : split.userId.toString();
      if (!balances[userId]) balances[userId] = 0;
      balances[userId] -= split.amount;
    });
  });

  return balances;
};

/**
 * Optimizes transactions using a greedy algorithm
 * Reduces the number of payments needed to settle all debts
 * @param {Object} balances - { userId: netAmount }
 * @returns {Array} transactions - [ { from: userId, to: userId, amount: number } ]
 *
 * Example: A pays 900 for A, B, C
 * Balances: A = +600, B = -300, C = -300
 * Result: B pays A 300, C pays A 300
 */
const optimizeTransactions = (balances) => {
  const transactions = [];

  // Separate creditors (positive balance) and debtors (negative balance)
  const creditors = [];
  const debtors = [];

  Object.entries(balances).forEach(([userId, amount]) => {
    const rounded = parseFloat(amount.toFixed(2));
    if (rounded > 0) creditors.push({ userId, amount: rounded });
    else if (rounded < 0) debtors.push({ userId, amount: Math.abs(rounded) });
  });

  // Sort descending so we process the largest amounts first
  creditors.sort((a, b) => b.amount - a.amount);
  debtors.sort((a, b) => b.amount - a.amount);

  let i = 0;
  let j = 0;

  while (i < creditors.length && j < debtors.length) {
    const creditor = creditors[i];
    const debtor = debtors[j];

    const settleAmount = Math.min(creditor.amount, debtor.amount);

    if (settleAmount > 0.01) {
      transactions.push({
        from: debtor.userId,
        to: creditor.userId,
        amount: parseFloat(settleAmount.toFixed(2)),
      });
    }

    creditor.amount -= settleAmount;
    debtor.amount -= settleAmount;

    if (creditor.amount < 0.01) i++;
    if (debtor.amount < 0.01) j++;
  }

  return transactions;
};

/**
 * Full pipeline: given expenses, return optimized settlement transactions
 * @param {Array} expenses
 * @returns {Array} transactions
 */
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
