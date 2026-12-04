// =============================================================================
// A01:2021 – Broken Access Control
// Challenge: Insecure Direct Object Reference (IDOR)
//
// THE BUG: /orders/:id fetches an order by its raw numeric id and never
// checks that the order actually belongs to the currently authenticated
// user. Any logged-in user can walk the id space and read anyone's data.
// =============================================================================
const express = require('express');
const jwt = require('jsonwebtoken');
const { pool } = require('../db');
const { FLAGS } = require('../flags');
const { requireAuth, JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

// Normal, correctly-written login (parameterized query) — included so this
// file is fully self-contained for the "view source" feature. The bug is
// only in the /orders/:id handler below.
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

// VULNERABLE: no ownership check against req.user.sub.
router.get('/orders/:id', requireAuth, async (req, res) => {
  const orderId = Number(req.params.id);
  const { rows } = await pool.query(
    'SELECT o.id, o.user_id, o.item, o.note, o.amount, u.username AS owner FROM orders o JOIN app_users u ON u.id = o.user_id WHERE o.id = $1',
    [orderId]
  );
  if (rows.length === 0) {
    return res.status(404).json({ error: 'Order not found' });
  }
  const order = rows[0];
  const response = { order };
  if (order.user_id !== req.user.sub) {
    response.warning = 'You just viewed an order that does not belong to your account. That is an IDOR.';
    response.flag = FLAGS['a01-idor'];
  }
  res.json(response);
});

module.exports = router;
