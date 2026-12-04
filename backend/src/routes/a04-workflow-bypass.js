// =============================================================================
// A04:2021 – Insecure Design
// Challenge (Hard): Broken checkout workflow / missing state machine
//
// THE BUG: the intended order flow is 3 steps:
//     1) POST /cart/add        (put the item in the cart)
//     2) POST /payment/authorize (actually pay)
//     3) POST /order/confirm   (finalize + ship)
// But /order/confirm NEVER verifies that step 2 happened. The server keeps
// per-session state yet forgets to enforce the transition "paid -> confirm".
// Skipping straight to /order/confirm ships a paid product for free — a
// business-logic / insecure-design flaw (no server-side state machine).
//
// Use the same sessionId across requests. Try calling /order/confirm WITHOUT
// ever calling /payment/authorize.
// =============================================================================
const express = require('express');
const { FLAGS } = require('../flags');

const router = express.Router();

// Per-session checkout state (in memory). Resets when the backend restarts.
const sessions = new Map();
function getSession(id) {
  if (!sessions.has(id)) sessions.set(id, { items: [], paid: false, confirmed: false });
  return sessions.get(id);
}

router.post('/cart/add', (req, res) => {
  const { sessionId = 'default', item = 'VulnLab Pro License' } = req.body || {};
  const s = getSession(sessionId);
  s.items.push(item);
  res.json({ message: `Added "${item}" to cart`, cart: s.items, state: { paid: s.paid } });
});

router.post('/payment/authorize', (req, res) => {
  const { sessionId = 'default' } = req.body || {};
  const s = getSession(sessionId);
  s.paid = true;
  res.json({ message: 'Payment authorized', state: { paid: s.paid } });
});

// VULNERABLE: confirms the order without checking s.paid.
router.post('/order/confirm', (req, res) => {
  const { sessionId = 'default' } = req.body || {};
  const s = getSession(sessionId);

  if (s.items.length === 0) {
    return res.status(400).json({ error: 'Cart is empty — add an item first.' });
  }

  // The missing guard that SHOULD be here:
  //   if (!s.paid) return res.status(402).json({ error: 'Payment required' });

  s.confirmed = true;
  const skippedPayment = !s.paid;
  res.json({
    message: `Order confirmed and shipped: ${s.items.join(', ')}`,
    paid: s.paid,
    flag: skippedPayment ? FLAGS['a04-workflow-bypass'] : undefined,
    note: skippedPayment
      ? 'You confirmed a shipped order without ever paying.'
      : 'You paid first — now try the same flow but SKIP /payment/authorize.',
  });
});

module.exports = router;
