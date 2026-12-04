// =============================================================================
// A07:2021 – Identification and Authentication Failures
// Challenge: No account lockout / rate limiting on login
//
// THE BUG: /login has zero attempt tracking — no lockout after N failures,
// no delay, no CAPTCHA. Since bob's password is a very common weak password,
// a small wordlist attack finds it almost instantly.
// =============================================================================
const express = require('express');
const { pool } = require('../db');
const { FLAGS } = require('../flags');

const router = express.Router();

// VULNERABLE: unlimited login attempts, no lockout, no delay.
router.post('/login', async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: 'username and password are required' });
  }

  const { rows } = await pool.query(
    'SELECT username, role FROM app_users WHERE username = $1 AND password_md5 = md5($2)',
    [username, password]
  );

  if (rows.length === 0) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const isTarget = rows[0].username === 'bob';
  res.json({
    message: `Welcome back, ${rows[0].username}!`,
    note: isTarget ? undefined : 'Target account for this challenge is "bob" — brute-force bob\'s password to obtain the flag.',
    flag: isTarget ? FLAGS['a07-brute-force-login'] : undefined,
  });
});

module.exports = router;
