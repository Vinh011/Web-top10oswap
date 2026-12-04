// =============================================================================
// A05:2021 – Security Misconfiguration
// Challenge: Verbose debug error page leaks secrets
//
// THE BUG: the catch block treats every uncaught error as "helpful debug
// info" and reflects err.stack AND the full process environment back to the
// client. This is realistic — plenty of real incidents trace back to a
// custom error handler (or a framework's debug mode left on in production)
// echoing process.env, config objects, or SQL text into a 500 response.
//
// Try: GET /whoami            (missing id -> throws -> leaks env)
//      GET /whoami?id=999     (unknown id -> throws -> leaks env)
// =============================================================================
const express = require('express');
const { FLAGS } = require('../flags');

const router = express.Router();

// Seed a synthetic "internal secret" in process.env so the verbose debug handler
// below has a concrete secret (containing this lab's flag) to leak.
process.env.INTERNAL_API_KEY = process.env.INTERNAL_API_KEY || FLAGS['a05-debug-stacktrace'];

const USERS = { 1: 'alice', 2: 'bob', 3: 'admin' };

router.get('/whoami', (req, res) => {
  try {
    const id = req.query.id;
    // Throws a TypeError whenever `id` isn't a known key, e.g. undefined or "999".
    const name = USERS[id].toUpperCase();
    res.json({ name });
  } catch (err) {
    // VULNERABLE: NODE_ENV=development style "verbose errors", left enabled.
    res.status(500).json({
      error: err.message,
      stack: err.stack,
      env: process.env,
    });
  }
});

module.exports = router;
