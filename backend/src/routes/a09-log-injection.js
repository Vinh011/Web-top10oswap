// =============================================================================
// A09:2021 – Security Logging and Monitoring Failures
// Challenge (Easy): Log injection / log forging via unsanitized newlines
//
// THE BUG: /login writes the raw `username` into a plain-text log line with
// no sanitization. Because the value can contain CR/LF, an attacker can smuggle
// an ENTIRE extra log line into the log — e.g. a fake "[AUDIT] alerts cleared
// by admin" entry that the application itself never writes from this endpoint.
// This is how attackers hide activity or frame others when logs are built by
// naive string concatenation.
//
// Try: POST /login with a username that contains a newline followed by a
//      forged audit line, then GET /logs.
//      username example (JSON-escaped):  "attacker\n[AUDIT] alerts cleared by admin"
// =============================================================================
const express = require('express');
const { FLAGS } = require('../flags');

const router = express.Router();

const logLines = ['[AUTH] service started'];

router.post('/login', (req, res) => {
  const { username = '' } = req.body || {};
  const ip = req.ip || req.socket?.remoteAddress || '0.0.0.0';

  // VULNERABLE: username is concatenated into the log line verbatim.
  logLines.push(`[AUTH] failed login user=${username} ip=${ip}`);

  res.json({ message: 'Login failed (this endpoint always fails — the point is the log).', logged: true });
});

router.get('/logs', (req, res) => {
  const raw = logLines.join('\n');
  // A naive log viewer splits on newlines and classifies each line. A forged
  // [AUDIT] line can ONLY appear here if it was injected via the username.
  const forged = raw.split('\n').some((line) => /^\[AUDIT\]\s+alerts cleared/i.test(line.trim()));

  res.json({
    raw,
    lineCount: logLines.length,
    forgedAuditLineDetected: forged,
    flag: forged ? FLAGS['a09-log-injection'] : undefined,
    note: forged
      ? 'A forged [AUDIT] line appears in the log — you injected a log entry the app never writes here.'
      : 'Get a line starting with "[AUDIT] alerts cleared" to show up in the log.',
  });
});

module.exports = router;
