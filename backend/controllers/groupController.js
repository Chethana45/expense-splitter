const Group = require('../models/Group');
const User = require('../models/User');

const createGroup = async (req, res) => {
  try {
    const { name, memberEmails = [] } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Group name is required' });
    }

    const normalizedEmails = [...new Set([
      ...memberEmails.map((email) => email.toLowerCase().trim()),
      req.user.email.toLowerCase(),
    ])];

    const users = await User.find({ email: { $in: normalizedEmails } });
    const foundEmails = users.map((user) => user.email.toLowerCase());
    const missingEmails = normalizedEmails.filter((email) => !foundEmails.includes(email));

    if (missingEmails.length > 0) {
      return res.status(400).json({
        message: 'Some members do not exist',
        missingEmails,
      });
    }

    const group = await Group.create({
      name,
      members: users.map((user) => user._id),
      createdBy: req.user._id,
    });

    const populatedGroup = await Group.findById(group._id).populate('members', 'name email');

    return res.status(201).json({ group: populatedGroup });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to create group', error: error.message });
  }
};

const getGroups = async (req, res) => {
  try {
    const groups = await Group.find({ members: req.user._id })
      .populate('members', 'name email')
      .sort({ createdAt: -1 });

    return res.status(200).json({ groups });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch groups', error: error.message });
  }
};

const getGroupById = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id).populate('members', 'name email');

    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    const isMember = group.members.some(
      (member) => member._id.toString() === req.user._id.toString()
    );

    if (!isMember) {
      return res.status(403).json({ message: 'Access denied' });
    }

    return res.status(200).json({ group });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch group', error: error.message });
  }
};

module.exports = {
  createGroup,
  getGroups,
  getGroupById,
};
