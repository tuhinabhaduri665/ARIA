const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const rateLimit = require('express-rate-limit');
const { v4: uuidv4 } = require('uuid');
const db = require('../db');
const { sendResetEmail } = require('../email');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
const limit = (max) => rateLimit({ windowMs: 15 * 60 * 1000, max, message: { error: 'Too many attempts, try again in 15 minutes.' } });
const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');
const isText = (...v) => v.every((x) => typeof x === 'string' && x.trim());

const publicUser = (u) => ({
  id: u.id, username: u.username, email: u.email, fullName: u.fullName, preferences: u.preferences
});
const sign = (u) => jwt.sign(
  { id: u.id, username: u.username, email: u.email, tv: u.tokenVersion || 0 },
  process.env.JWT_SECRET,
  { expiresIn: '7d' }
);
// Express 4 does not catch async errors by itself
const safe = (fn) => (req, res) => fn(req, res).catch((e) => {
  console.error('Auth error:', e);
  res.status(500).json({ error: 'Server error. Please try again.' });
});

router.post('/register', limit(20), safe(async (req, res) => {
  const { username, email, password, fullName } = req.body;
  if (!isText(username, email, password, fullName)) return res.status(400).json({ error: 'All fields are required' });
  if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });
  const mail = email.trim().toLowerCase();
  const name = username.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) return res.status(400).json({ error: 'Invalid email format' });
  if (name.includes('@')) return res.status(400).json({ error: 'Username cannot contain @' });

  const user = {
    id: uuidv4(), username: name, email: mail, fullName: fullName.trim(),
    password: await bcrypt.hash(password, 12), tokenVersion: 0,
    createdAt: new Date().toISOString(),
    preferences: { theme: 'dark', model: 'aria-pro', voice: 'default', autoMode: true }
  };
  if (!(await db.create(user))) return res.status(409).json({ error: 'User with this email or username already exists' });

  res.status(201).json({ message: 'Account created successfully', token: sign(user), user: publicUser(user) });
}));

router.post('/login', limit(20), safe(async (req, res) => {
  const { email, password } = req.body;
  if (!isText(email, password)) return res.status(400).json({ error: 'Email and password are required' });
  const user = await db.findByLogin(email);
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  res.json({ message: 'Login successful', token: sign(user), user: publicUser(user) });
}));

router.post('/forgot-password', limit(5), safe(async (req, res) => {
  const { email } = req.body;
  if (!isText(email)) return res.status(400).json({ error: 'Email is required' });
  const user = await db.findByLogin(email);
  if (user) {
    const token = crypto.randomBytes(32).toString('hex');
    await db.update(user.id, { resetHash: sha256(token), resetExpires: Date.now() + 15 * 60 * 1000 });
    // Built from config, never from request headers, so it can't be pointed elsewhere
    const base = (process.env.FRONTEND_URL || (process.env.NODE_ENV === 'production' ? 'https://aria-plum.vercel.app' : 'http://localhost:5173')).replace(/\/+$/, '');
    // Not awaited: response time must not reveal whether the account exists
    sendResetEmail(user.email, `${base}/reset-password#${token}`).catch((e) => console.error('Email error:', e.message));
  }
  res.json({ message: 'If that account exists, a reset link is on its way.' });
}));

router.post('/reset-password', limit(10), safe(async (req, res) => {
  const { token, password } = req.body;
  if (!isText(token, password)) return res.status(400).json({ error: 'Token and password are required' });
  if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });
  const ok = await db.consumeReset(sha256(token), await bcrypt.hash(password, 12));
  if (!ok) return res.status(400).json({ error: 'This reset link is invalid or has expired' });
  res.json({ message: 'Password updated. Please sign in.' });
}));

router.get('/profile', authenticateToken, safe(async (req, res) => {
  const user = await db.findById(req.user.id);
  res.json({ ...publicUser(user), createdAt: user.createdAt });
}));

router.put('/preferences', authenticateToken, safe(async (req, res) => {
  const user = await db.findById(req.user.id);
  const preferences = { ...user.preferences, ...req.body };
  await db.update(user.id, { preferences });
  res.json({ message: 'Preferences updated', preferences });
}));

module.exports = router;
