// =============================================================================
// A03:2021 – Injection
// Challenge: Classic SQL Injection login bypass
//
// THE BUG: the query is built with raw string concatenation instead of a
// parameterized query. A payload like username = admin' -- with an empty
// password (or the classic ' OR '1'='1' -- in either field) changes the
// query's logic and bypasses authentication entirely.
// =============================================================================
const express = require('express');
const jwt = require('jsonwebtoken');
const { pool } = require('../db');
const { FLAGS } = require('../flags');
const { JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

router.post('/login', async (req, res) => {
  const { username = '', password = '' } = req.body || {};

  // VULNERABLE: raw string concatenation straight into the SQL query.
  const query = `SELECT id, username, role FROM app_users WHERE username = '${username}' AND password_md5 = md5('${password}')`;

  try {
    const { rows } = await pool.query(query);
    if (rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials', queryExecuted: query });
    }
    const user = rows[0];
    const token = jwt.sign({ sub: user.id, username: user.username, role: user.role }, JWT_SECRET);
    res.json({
      message: `Logged in as ${user.username} (role: ${user.role})`,
      token,
      queryExecuted: query,
      flag: FLAGS['a03-sqli-login'],
    });
  } catch (err) {
    // A real app shouldn't leak this, but seeing the raw DB error is exactly
    // what helps a learner understand *why* the payload worked or broke.
    res.status(500).json({ error: 'Database error', detail: err.message, queryExecuted: query });
  }
});

module.exports = router;
