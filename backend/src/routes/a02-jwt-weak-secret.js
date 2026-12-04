// =============================================================================
// A02:2021 – Cryptographic Failures
// Challenge: JWT signed with a weak, guessable secret
//
// THE BUG: this challenge signs/verifies its tokens with its OWN short,
// dictionary-word secret ("supersecret") instead of a proper random key —
// simulating a real leaked/guessed signing secret. Anyone who recovers the
// secret (via the "View source" button, a common JWT-secret wordlist, or a
// tool like jwt_tool / hashcat -m 16500) can *forge* a token for any user,
// including an admin they've never authenticated as.
// =============================================================================
const express = require('express');
const jwt = require('jsonwebtoken');
const { pool } = require('../db');
const { FLAGS } = require('../flags');

const router = express.Router();

// TODO(before-launch): move this to an env var and rotate it. For now it's
// fine, nobody will guess "supersecret"... right?
const WEAK_SECRET = process.env.JWT_WEAK_SECRET_A02 || 'supersecret';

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
  const token = jwt.sign({ sub: user.id, username: user.username, role: user.role }, WEAK_SECRET, {
    algorithm: 'HS256',
  });
  res.json({ token });
});

// Trusts the role claim embedded in the token. If you can forge a token with
// role: "admin" and sign it with the recovered secret, you're in.
router.get('/admin/whoami', (req, res) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Missing Authorization: Bearer <token> header' });

  let payload;
  try {
    payload = jwt.verify(token, WEAK_SECRET);
  } catch (err) {
    return res.status(401).json({ error: 'Invalid signature', detail: err.message });
  }

  if (payload.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden: admin role required', yourClaims: payload });
  }
  res.json({ message: `Welcome, admin ${payload.username || '(forged)'}!`, flag: FLAGS['a02-jwt-weak-secret'] });
});

module.exports = router;
