// =============================================================================
// A04:2021 – Insecure Design
// Challenge: Business logic flaw — purchasing a negative quantity
//
// THE BUG: /purchase computes `total = price * quantity` and adds it to the
// shopper's balance as "amount refunded/charged" without ever validating
// that quantity is a positive integer. A negative quantity makes the total
// negative, and subtracting a negative number *increases* the balance —
// letting you mint money out of thin air. This isn't a coding typo, it's a
// missing business rule (insecure design).
// =============================================================================
const express = require('express');
const { pool } = require('../db');
const { FLAGS } = require('../flags');

const router = express.Router();
const TARGET_BALANCE = 1000000; // "get rich" threshold that reveals the flag

router.get('/products', async (req, res) => {
  const { rows } = await pool.query('SELECT id, name, price, stock FROM products ORDER BY id');
  const shopper = await pool.query('SELECT balance FROM app_users WHERE username = $1', ['shopper']);
  res.json({ products: rows, yourBalance: shopper.rows[0]?.balance ?? 0 });
});

// VULNERABLE: no check that quantity > 0.
router.post('/purchase', async (req, res) => {
  const { productId, quantity } = req.body || {};
  if (!productId || quantity === undefined) {
    return res.status(400).json({ error: 'productId and quantity are required' });
  }

  const product = await pool.query('SELECT id, name, price FROM products WHERE id = $1', [productId]);
  if (product.rows.length === 0) return res.status(404).json({ error: 'No such product' });

  const total = Number(product.rows[0].price) * Number(quantity);

  const updated = await pool.query(
    `UPDATE app_users SET balance = balance - $1 WHERE username = 'shopper' RETURNING balance`,
    [total]
  );
  const newBalance = Number(updated.rows[0].balance);

  res.json({
    purchased: { product: product.rows[0].name, quantity: Number(quantity), total },
    newBalance,
    flag: newBalance >= TARGET_BALANCE ? FLAGS['a04-negative-quantity'] : undefined,
  });
});

module.exports = router;
