// =============================================================================
// A01:2021 – Broken Access Control
// Challenge (Medium): Mass assignment / over-posting -> role escalation
//
// THE BUG: /update-profile blindly spreads the entire request body onto the
// in-memory user object. The UI only ever sends { displayName, bio }, but
// nothing stops a client from ALSO sending { role: "admin" } — a field the
// user should never control. This "mass assignment" (a.k.a. over-posting /
// autobinding) is a classic broken-access-control variant.
//
// Try: POST /update-profile { "displayName": "x", "role": "admin" }
//      then GET /me
// =============================================================================
const express = require('express');
const { FLAGS } = require('../flags');

const router = express.Router();

// A fresh per-process "account" for the current trainee. Starts as a plain user.
const account = { id: 1, username: 'trainee', displayName: 'Trainee', bio: '', role: 'user' };

router.get('/me', (req, res) => {
  const response = { account };
  if (account.role === 'admin') {
    response.warning = 'Your account somehow has role=admin — you set a field the server never meant to expose.';
    response.flag = FLAGS['a01-mass-assignment'];
  }
  res.json(response);
});

// VULNERABLE: Object.assign copies EVERY key from the client body, including
// privileged fields like `role` that should be server-controlled only.
router.post('/update-profile', (req, res) => {
  const body = req.body || {};
  Object.assign(account, body); // <-- no field allowlist
  res.json({ message: 'Profile updated', account });
});

// How it SHOULD be written (allowlist only the editable fields):
//   const { displayName, bio } = req.body || {};
//   if (displayName !== undefined) account.displayName = displayName;
//   if (bio !== undefined) account.bio = bio;

module.exports = router;
