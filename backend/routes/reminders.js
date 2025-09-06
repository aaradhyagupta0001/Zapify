import express from 'express';
import jwt from 'jsonwebtoken';
import Reminder from '../models/Reminder.js';
import User from '../models/User.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';

// Middleware to check JWT
function auth(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}

// Get all reminders for user
router.get('/', auth, async (req, res) => {
  const reminders = await Reminder.find({ user: req.userId });
  res.json(reminders);
});

// Create reminder
router.post('/', auth, async (req, res) => {
  const { text, time, category, recurring, done } = req.body;
  const reminder = await Reminder.create({
    user: req.userId, text, time, category, recurring, done: !!done
  });
  res.json(reminder);
});

// Update reminder
router.put('/:id', auth, async (req, res) => {
  const { text, time, category, recurring, done } = req.body;
  const reminder = await Reminder.findOneAndUpdate(
    { _id: req.params.id, user: req.userId },
    { text, time, category, recurring, done },
    { new: true }
  );
  res.json(reminder);
});

// Delete reminder
router.delete('/:id', auth, async (req, res) => {
  await Reminder.findOneAndDelete({ _id: req.params.id, user: req.userId });
  res.json({ success: true });
});

export default router;
