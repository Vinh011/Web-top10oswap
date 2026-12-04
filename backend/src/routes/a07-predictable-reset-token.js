// =============================================================================
// A07:2021 – Identification and Authentication Failures
// Challenge (Medium): Predictable password-reset token
//
// THE BUG: the "forgot password" token is a pure, deterministic function of
// the (public) username — md5('reset:' + username) — with NO secret, NO
// randomness, and NO expiry. Whoever knows a username can compute that user's
// reset token offline and take over the account, without ever receiving the
// email. Reset tokens must be long, random, single-use and time-limited.
//
// You control your own account (alice): request a reset to learn the token
// format, reverse the formula, then compute admin's token and reset admin.
//
// Try: POST /forgot { "username": "alice" }   (see devToken + formula)
//      GET  /reset?username=admin&token=<the token YOU computed for admin>
// =============================================================================
const express = require('express');
const crypto = require('crypto');
const { FLAGS } = require('../flags');

const router = express.Router();

// VULNERABLE: no secret, no salt, no randomness, no expiry.
function resetTokenFor(username) {
  return crypto.createHash('md5').update(`reset:${username}`).digest('hex');
}

router.post('/forgot', (req, res) => {
  const { username } = req.body || {};
  if (!username) return res.status(400).json({ error: 'username is required' });

  const token = resetTokenFor(username);
  res.json({
    message: `If ${username} exists, a reset link was emailed.`,
    // "Dev convenience" leak: in a real app this would only go to the inbox,
    // but the token is derivable from the username anyway — that's the bug.
    devToken: token,
    formulaHint: "token = md5('reset:' + username)",
  });
});

router.get('/reset', (req, res) => {
  const { username = '', token = '' } = req.query;
  const expected = resetTokenFor(username);

  if (token !== expected) {
    return res.status(403).json({ error: 'Invalid reset token for that user.' });
  }

  const response = { message: `Reset token accepted for ${username}. You may now set a new password.` };
  if (username === 'admin') {
    response.warning = 'You just proved you can reset the ADMIN account without any access to its email.';
    response.flag = FLAGS['a07-predictable-reset-token'];
  }
  res.json(response);
});

module.exports = router;
