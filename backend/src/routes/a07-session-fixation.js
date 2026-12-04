// =============================================================================
// A07:2021 – Identification and Authentication Failures
// Challenge: Session fixation
//
// THE BUG: /init accepts a session id supplied by the CLIENT (via the
// `labsid` cookie or query param) instead of always minting a fresh random
// one server-side. /login then reuses that same session id and never
// regenerates it after authentication. That means an attacker can plant a
// known session id on a victim (e.g. via a crafted link: ?labsid=ATTACKER123)
// *before* the victim logs in, then reuse that same id afterwards to inherit
// the victim's authenticated session.
//
// Flow to reproduce:
//   1. GET  /init?labsid=ATTACKER123        (attacker "plants" a session id)
//   2. POST /simulate-victim-login          (stands in for the victim
//                                             clicking the attacker's link
//                                             and logging in as `victim`,
//                                             reusing labsid=ATTACKER123)
//   3. GET  /account  with cookie labsid=ATTACKER123  -> now returns
//                                             the victim's account + flag.
// =============================================================================
const express = require('express');
const { pool } = require('../db');
const { FLAGS } = require('../flags');

const router = express.Router();

// In-memory session store: sessionId -> { username, role }. Fine for a lab;
// wiped on backend restart / `reset.sh`.
const sessions = new Map();

function randomId() {
  return require('crypto').randomBytes(12).toString('hex');
}

// VULNERABLE: honors a client-supplied session id instead of always
// generating a fresh one.
router.get('/init', (req, res) => {
  const clientSuppliedId = req.query.labsid || req.cookies?.labsid;
  const sessionId = clientSuppliedId || randomId();
  if (!sessions.has(sessionId)) sessions.set(sessionId, { username: null, role: null });
  res.cookie('labsid', sessionId, { httpOnly: false, sameSite: 'lax' });
  res.json({ message: 'Session initialized', labsid: sessionId });
});

// Stands in for "the victim clicks the attacker's link (which already set
// labsid) and logs in normally". VULNERABLE: does not rotate the session id
// on login (no session regeneration on privilege change).
router.post('/simulate-victim-login', async (req, res) => {
  const sessionId = req.cookies?.labsid || req.query.labsid;
  if (!sessionId) return res.status(400).json({ error: 'No labsid session — call GET /init first' });

  const { rows } = await pool.query('SELECT username, role FROM app_users WHERE username = $1', ['victim']);
  sessions.set(sessionId, { username: rows[0].username, role: rows[0].role });

  res.json({ message: `"victim" logged in and reused session id ${sessionId} (not rotated!)` });
});

router.get('/account', (req, res) => {
  const sessionId = req.cookies?.labsid || req.query.labsid;
  const session = sessionId ? sessions.get(sessionId) : null;

  if (!session || !session.username) {
    return res.status(401).json({ error: 'No authenticated session for this labsid' });
  }

  res.json({
    account: session,
    flag: session.username === 'victim' ? FLAGS['a07-session-fixation'] : undefined,
  });
});

module.exports = router;
