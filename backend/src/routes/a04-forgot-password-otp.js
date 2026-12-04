// =============================================================================
// A04:2021 – Insecure Design
// Challenge: "Forgot password" OTP flow with no rate limiting or lockout
//
// THE BUG: the OTP is only 4 digits (10,000 possibilities) and /verify-otp
// has no rate limit, no lockout, no delay, and no CAPTCHA. This is an
// insecure *design* choice, not a simple coding typo — a correctly-coded
// 4-digit OTP with unlimited attempts is brute-forceable in seconds.
// The OTP itself is never returned to the client (simulating "sent by
// email") — you're meant to brute force it against /verify-otp.
// =============================================================================
const express = require('express');
const { pool } = require('../db');
const { FLAGS } = require('../flags');

const router = express.Router();

router.post('/request-otp', async (req, res) => {
  const { username } = req.body || {};
  if (!username) return res.status(400).json({ error: 'username is required' });

  const { rows } = await pool.query('SELECT id FROM app_users WHERE username = $1', [username]);
  if (rows.length === 0) return res.status(404).json({ error: 'No such user' });

  const code = String(Math.floor(Math.random() * 10000)).padStart(4, '0');
  await pool.query('INSERT INTO otp_codes (username, code) VALUES ($1, $2)', [username, code]);

  res.json({ message: `A 4-digit reset code was "emailed" to ${username}. (Not shown here on purpose — brute force /verify-otp.)` });
});

// VULNERABLE: unlimited attempts, no delay, no lockout.
router.post('/verify-otp', async (req, res) => {
  const { username, code } = req.body || {};
  if (!username || !code) return res.status(400).json({ error: 'username and code are required' });

  const { rows } = await pool.query(
    `SELECT id FROM otp_codes WHERE username = $1 AND code = $2 AND used = false ORDER BY created_at DESC LIMIT 1`,
    [username, String(code).padStart(4, '0')]
  );

  if (rows.length === 0) {
    return res.status(401).json({ error: 'Invalid or expired code' });
  }

  await pool.query('UPDATE otp_codes SET used = true WHERE id = $1', [rows[0].id]);
  res.json({ message: `Code accepted. Password for ${username} has been reset.`, flag: FLAGS['a04-forgot-password-otp'] });
});

module.exports = router;
