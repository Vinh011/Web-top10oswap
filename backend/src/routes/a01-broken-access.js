// =============================================================================
// A01:2021 – Broken Access Control
// Challenge: Missing function-level access control
//
// THE BUG: /admin/stats only checks that the caller presents *any* validly
// signed token (see requireAuth) — it never checks req.user.role === 'admin'.
// A regular user (e.g. alice) can call an admin-only endpoint directly.
// =============================================================================
const express = require('express');
const jwt = require('jsonwebtoken');
const { pool } = require('../db');
const { FLAGS } = require('../flags');
const { requireAuth, JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

router.post('/login', async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: 'username and password are required' });
  }
  const { rows } = await pool.query(
    'SELECT id, username, role FROM app_users WHERE username = $1 AND password_md5 = md5($2)',
    [username, password]
  );
  if (rows.length === 0) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const user = rows[0];
  const token = jwt.sign({ sub: user.id, username: user.username, role: user.role }, JWT_SECRET);
  res.json({ token, user });
});

// VULNERABLE: forgot to check req.user.role === 'admin' here.
router.get('/admin/stats', requireAuth, async (req, res) => {
  const { rows } = await pool.query('SELECT count(*)::int AS total_users FROM app_users');
  const isActuallyAdmin = req.user.role === 'admin';
  res.json({
    calledBy: { username: req.user.username, role: req.user.role },
    stats: { totalUsers: rows[0].total_users, revenueToday: 13337.42 },
    note: isActuallyAdmin
      ? 'You are really an admin, so this is expected.'
      : 'This endpoint should have rejected you — you are not an admin!',
    flag: isActuallyAdmin ? undefined : FLAGS['a01-broken-access'],
  });
});

module.exports = router;
