// =============================================================================
// A09:2021 – Security Logging and Monitoring Failures
// Challenge: compare an endpoint with NO logging to one that detects abuse
//
// THE LESSON: /vulnerable-login and /monitored-login enforce the exact same
// (weak, intentionally brute-forceable) credential check. The difference is
// entirely in what happens around it:
//   - /vulnerable-login logs nothing at all, ever. A brute-force attack
//     against it leaves zero trace.
//   - /monitored-login records every attempt to security_logs and raises an
//     ALERT once 5+ failures for the same actor happen within 60 seconds —
//     visible via GET /alerts, like a tiny SOC dashboard would show.
//
// Try scripting a small brute-force against BOTH endpoints (send an
// `X-Actor-Id` header so attempts group together), then compare what each
// one left behind.
// =============================================================================
const express = require('express');
const { pool } = require('../db');
const { FLAGS } = require('../flags');

const router = express.Router();
const DEMO_USER = { username: 'bob', password: 'password123' };
const ALERT_THRESHOLD = 5;
const ALERT_WINDOW_MS = 60 * 1000;

// VULNERABLE (by omission): no logging of authentication attempts anywhere.
router.post('/vulnerable-login', (req, res) => {
  const { username, password } = req.body || {};
  const ok = username === DEMO_USER.username && password === DEMO_USER.password;
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
  res.json({ message: 'Logged in (and nobody will ever know you tried 10,000 passwords to get here).' });
});

router.post('/monitored-login', async (req, res) => {
  const { username, password } = req.body || {};
  const actor = req.header('x-actor-id') || req.ip || 'unknown';
  const ok = username === DEMO_USER.username && password === DEMO_USER.password;

  await pool.query(
    'INSERT INTO security_logs (source, event, username, ip, detail) VALUES ($1, $2, $3, $4, $5)',
    ['monitored', ok ? 'LOGIN_SUCCESS' : 'LOGIN_FAILURE', username || null, actor, ok ? null : 'bad credentials']
  );

  if (!ok) {
    const since = new Date(Date.now() - ALERT_WINDOW_MS);
    const { rows } = await pool.query(
      `SELECT count(*)::int AS n FROM security_logs WHERE source = 'monitored' AND event = 'LOGIN_FAILURE' AND ip = $1 AND created_at >= $2`,
      [actor, since]
    );
    if (rows[0].n >= ALERT_THRESHOLD) {
      await pool.query(
        'INSERT INTO security_logs (source, event, username, ip, detail) VALUES ($1, $2, $3, $4, $5)',
        ['monitored', 'ALERT', username || null, actor, `${rows[0].n} failed logins in under 60s — possible brute force`]
      );
    }
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  res.json({ message: 'Logged in.' });
});

router.get('/alerts', async (req, res) => {
  const { rows } = await pool.query(
    `SELECT event, username, ip, detail, created_at FROM security_logs WHERE source = 'monitored' ORDER BY created_at DESC LIMIT 50`
  );
  const alerts = rows.filter((r) => r.event === 'ALERT');
  res.json({ recentLogs: rows, alerts, flag: alerts.length > 0 ? FLAGS['a09-logging-monitoring'] : undefined });
});

module.exports = router;
