const Expense = require('../models/Expense');
const Group = require('../models/Group');
const {
  splitEqually,
  getSettlementTransactions,
} = require('../utils/splitter');

const addExpense = async (req, res) => {
  try {
    const { groupId, description, amount } = req.body;

    if (!groupId || !description || !amount) {
      return res.status(400).json({ message: 'groupId, description and amount are required' });
    }

    const group = await Group.findById(groupId).populate('members', 'name email');

    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    const isMember = group.members.some(
      (member) => member._id.toString() === req.user._id.toString()
    );

    if (!isMember) {
      return res.status(403).json({ message: 'Only group members can add expenses' });
    }

    const memberIds = group.members.map((member) => member._id.toString());
    const splits = splitEqually(Number(amount), memberIds);

    const expense = await Expense.create({
      group: group._id,
      description,
      amount: Number(amount),
      paidBy: req.user._id,
      splits,
    });

    const populatedExpense = await Expense.findById(expense._id)
      .populate('paidBy', 'name email')
      .populate('splits.userId', 'name email');

    return res.status(201).json({ expense: populatedExpense });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to add expense', error: error.message });
  }
};

const getExpensesByGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.groupId).populate('members', 'name email');

    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    const isMember = group.members.some(
      (member) => member._id.toString() === req.user._id.toString()
    );

    if (!isMember) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const expenses = await Expense.find({ group: group._id })
      .populate('paidBy', 'name email')
      .populate('splits.userId', 'name email')
      .sort({ createdAt: -1 });

    const settlements = getSettlementTransactions(expenses);

    return res.status(200).json({
      group,
      expenses,
      settlements,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch expenses', error: error.message });
  }
};

module.exports = {
  addExpense,
  getExpensesByGroup,
};
