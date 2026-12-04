// =============================================================================
// A08:2021 – Software and Data Integrity Failures
// Challenge (Medium): Integrity check with a client-chosen key
//
// THE BUG: /verify-token recomputes HMAC-SHA256(data, key) and compares it to
// the supplied hmac — but the KEY is taken from the request too. An attacker
// just picks their own key, signs their own data (role=admin) with it, and
// sends all three. The HMAC "matches" because they chose the key, so the
// integrity check proves nothing. A signing key must be a server-side secret
// the client never controls.
//
// Try: locally compute h = HMAC-SHA256('{"role":"admin"}', 'mykey')
//      POST /verify-token { "data": "{\"role\":\"admin\"}", "key": "mykey", "hmac": h }
// =============================================================================
const express = require('express');
const crypto = require('crypto');
const { FLAGS } = require('../flags');

const router = express.Router();

router.post('/verify-token', (req, res) => {
  const { data, key, hmac } = req.body || {};
  if (data === undefined || key === undefined || hmac === undefined) {
    return res.status(400).json({ error: 'data, key and hmac are all required' });
  }

  // VULNERABLE: the verification key comes from the client. This makes the
  // HMAC a self-fulfilling check rather than an integrity guarantee.
  const expected = crypto.createHmac('sha256', String(key)).update(String(data)).digest('hex');
  if (expected !== String(hmac)) {
    return res.status(401).json({ error: 'HMAC mismatch', expected });
  }

  let claims;
  try {
    claims = JSON.parse(String(data));
  } catch (err) {
    return res.status(400).json({ error: 'data must be JSON', detail: err.message });
  }

  if (claims.role === 'admin') {
    return res.json({ message: 'Admin token verified (with YOUR key).', claims, flag: FLAGS['a08-client-hmac-key'] });
  }
  res.json({ message: `Token verified for role "${claims.role}".`, claims });
});

module.exports = router;
