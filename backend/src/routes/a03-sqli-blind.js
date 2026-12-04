// =============================================================================
// A03:2021 – Injection
// Challenge (Hard): Blind boolean-based SQL Injection
//
// THE BUG: /check-username concatenates `u` into a query but only ever tells
// you WHETHER a row matched ({ exists: true/false }) — never the data itself.
// That one bit of feedback is enough: by injecting a boolean sub-condition
// that tests one character of a hidden secret at a time, you can extract the
// whole value char-by-char ("blind" extraction).
//
// The secret lives in app_secrets where name='a03-blind'. Example probe:
//   GET /check-username?u=alice' AND (SELECT ascii(substring(secret,1,1))
//       FROM app_secrets WHERE name='a03-blind')=70--
// 'alice' exists, so exists=true ONLY when the guessed character matches.
// Automate the sweep to recover the full FLAG{...}.
// =============================================================================
const express = require('express');
const { pool } = require('../db');

const router = express.Router();

router.get('/check-username', async (req, res) => {
  const { u = '' } = req.query;

  // VULNERABLE: raw concatenation. Only a boolean is ever returned, though.
  const query = `SELECT 1 FROM app_users WHERE username = '${u}'`;

  try {
    const { rows } = await pool.query(query);
    // Blind on purpose: no rows, no columns, no error text — just one bit.
    res.json({ exists: rows.length > 0 });
  } catch (err) {
    // Even errors are squashed to the same shape so the channel stays "blind".
    res.json({ exists: false });
  }
});

module.exports = router;
