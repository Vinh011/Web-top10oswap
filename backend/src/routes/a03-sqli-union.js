// =============================================================================
// A03:2021 – Injection
// Challenge (Medium): UNION-based SQL Injection -> data exfiltration
//
// THE BUG: /product-search concatenates the `q` parameter straight into a
// LIKE clause. The query selects 3 columns (id, name, price), so a UNION
// SELECT with 3 matching columns lets you pull data out of ANY table —
// including `app_secrets`, which the app never exposes through its API.
//
// Try: GET /product-search?q=zzz' UNION SELECT id, secret, 0 FROM app_secrets--
// =============================================================================
const express = require('express');
const { pool } = require('../db');
const { FLAGS } = require('../flags');

const router = express.Router();

router.get('/product-search', async (req, res) => {
  const { q = '' } = req.query;

  // VULNERABLE: raw concatenation into the SQL string (3 selected columns).
  const query = `SELECT id, name, price FROM products WHERE name LIKE '%${q}%' ORDER BY id`;

  try {
    const { rows } = await pool.query(query);
    const leaked = rows.some((r) => String(r.name).includes(FLAGS['a03-sqli-union']));
    res.json({
      queryExecuted: query,
      results: rows,
      flag: leaked ? FLAGS['a03-sqli-union'] : undefined,
    });
  } catch (err) {
    // Leaking the DB error is realistic and helps the learner fix their UNION
    // (e.g. "each UNION query must have the same number of columns").
    res.status(500).json({ error: 'Database error', detail: err.message, queryExecuted: query });
  }
});

module.exports = router;
