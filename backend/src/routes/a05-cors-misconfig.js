// =============================================================================
// A05:2021 – Security Misconfiguration
// Challenge (Hard): Over-permissive CORS — reflected Origin + credentials
//
// THE BUG: /account-data returns sensitive data and sets CORS headers by
// REFLECTING whatever Origin the request carried, together with
// Access-Control-Allow-Credentials: true. That combination means ANY website
// a victim visits can make a credentialed cross-origin request to this
// endpoint and read the response — defeating the same-origin policy.
//
// Demonstrate it by sending an attacker-controlled Origin:
//   GET /account-data   with header  Origin: https://evil.example
// The server echoes that origin back in Access-Control-Allow-Origin, proving
// a malicious page could have read your account data.
// =============================================================================
const express = require('express');
const { FLAGS } = require('../flags');

const router = express.Router();

const TRUSTED_ORIGIN = 'http://localhost:5173';

router.get('/account-data', (req, res) => {
  // Browsers forbid JS fetch() from setting a custom `Origin` header, so the
  // in-app HTTP console forwards a user-typed Origin as `x-simulated-origin`
  // (while curl / Burp / real cross-origin pages send `Origin` directly).
  const simulatedOrigin = req.headers['x-simulated-origin'];
  const origin = simulatedOrigin || req.headers.origin;

  // VULNERABLE: reflect ANY origin and allow credentials. A correct config
  // would allowlist specific origins and never reflect arbitrary ones while
  // credentials are enabled.
  if (origin) {
    if (!simulatedOrigin) {
      res.set('Access-Control-Allow-Origin', origin);
      res.set('Access-Control-Allow-Credentials', 'true');
      res.set('Vary', 'Origin');
    } else {
      // Keep browser transport CORS intact for the local UI while exposing the
      // reflected value for inspection.
      res.set('X-Reflected-Allow-Origin', origin);
      res.set('Access-Control-Expose-Headers', 'X-Reflected-Allow-Origin');
    }
  }

  const crossOrigin = Boolean(origin) && origin !== TRUSTED_ORIGIN;
  res.json({
    accountData: { user: 'alice', email: 'alice@vulnlab.local', balance: 250.0 },
    reflectedAllowOrigin: origin || '(none)',
    allowCredentials: Boolean(origin),
    flag: crossOrigin ? FLAGS['a05-cors-misconfig'] : undefined,
    note: crossOrigin
      ? 'The server reflected your cross-origin value AND allowed credentials — any site could read this.'
      : 'Set an Origin header to a site you do not control (e.g. https://evil.example) and watch it get reflected.',
  });
});

module.exports = router;
