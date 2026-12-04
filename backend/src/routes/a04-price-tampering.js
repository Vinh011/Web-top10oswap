// =============================================================================
// A04:2021 – Insecure Design
// Challenge (Easy): Client-controlled price (price tampering)
//
// THE BUG: /checkout trusts the `price` sent in the request body instead of
// looking the price up server-side from the product catalog. The browser UI
// always sends the real price, but nothing stops a client from sending their
// own. Paying $1 (or $0) for the $999 "Pro License" is a pure design flaw:
// the server should never trust a price the client can edit.
//
// Try: POST /checkout { "productId": "pro-license", "price": 0 }
// =============================================================================
const express = require('express');
const { FLAGS } = require('../flags');

const router = express.Router();

// The REAL catalog the server should be using as the source of truth.
const CATALOG = {
  'sticker-pack': { name: 'Sticker Pack', price: 4.99 },
  'pro-license': { name: 'VulnLab Pro License', price: 999.0 },
};

router.get('/catalog', (req, res) => {
  res.json({ catalog: CATALOG, note: 'The checkout endpoint trusts whatever price YOU send.' });
});

router.post('/checkout', (req, res) => {
  const { productId, price } = req.body || {};
  const product = CATALOG[productId];
  if (!product) return res.status(404).json({ error: 'Unknown productId', known: Object.keys(CATALOG) });
  if (price === undefined) return res.status(400).json({ error: 'price is required (that is the bug!)' });

  // VULNERABLE: charges the client-supplied price, never compares to CATALOG.
  const charged = Number(price);
  const underpaidPremium = productId === 'pro-license' && charged < product.price;

  res.json({
    message: `Order placed: ${product.name} for $${charged}`,
    realPrice: product.price,
    chargedPrice: charged,
    flag: underpaidPremium ? FLAGS['a04-price-tampering'] : undefined,
    note: underpaidPremium
      ? 'You just bought the Pro License for less than its real price.'
      : 'Try buying the Pro License for less than $999.',
  });
});

module.exports = router;
