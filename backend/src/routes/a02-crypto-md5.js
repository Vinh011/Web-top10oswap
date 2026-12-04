// =============================================================================
// A02:2021 – Cryptographic Failures
// Challenge: Unsalted MD5 password storage + a "debug export" endpoint that
// leaks the whole user table, hashes included.
//
// THE BUG: passwords are hashed with plain MD5, no salt, no work factor.
// /users-dump requires no authentication at all and returns every hash.
// MD5 is fast to brute force / rainbow-table, so an attacker who obtains the
// dump can crack weak passwords offline in seconds.
// =============================================================================
const express = require('express');
const { pool } = require('../db');
const { FLAGS } = require('../flags');

const router = express.Router();

// VULNERABLE: no auth, dumps raw hashes. This is what a misconfigured
// "internal debug" route or an unauthenticated admin API looks like.
router.get('/users-dump', async (req, res) => {
  const { rows } = await pool.query('SELECT username, password_md5, role FROM app_users ORDER BY id');
  res.json({ users: rows, hint: 'MD5, no salt. Try cracking one with hashcat/CrackStation.' });
});

// Lets the learner prove they cracked a hash by logging in with the
// plaintext they recovered.
router.post('/verify', async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: 'username and password are required' });
  }
  const { rows } = await pool.query(
    'SELECT username, role FROM app_users WHERE username = $1 AND password_md5 = md5($2)',
    [username, password]
  );
  if (rows.length === 0) {
    return res.status(401).json({ error: 'Wrong username/password (or hash not cracked yet)' });
  }
  const user = rows[0];
  const crackedAdmin = user.username === 'legacy_admin' && user.role === 'admin';
  res.json({
    message: `Welcome, ${user.username}!`,
    flag: crackedAdmin ? FLAGS['a02-crypto-md5'] : undefined,
  });
});

module.exports = router;
