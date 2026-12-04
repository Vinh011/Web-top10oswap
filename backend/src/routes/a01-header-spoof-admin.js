// =============================================================================
// A01:2021 – Broken Access Control
// Challenge (Hard): "Internal only" endpoint protected by a client-supplied
// header (X-Forwarded-For) trust.
//
// THE BUG: /admin/metrics is meant to be reachable "only from the internal
// network / localhost". Instead of enforcing that at the network layer, the
// code trusts the X-Forwarded-For (or X-Real-IP) header — which is fully
// attacker-controlled. Spoofing it to 127.0.0.1 bypasses the check. This is
// a very common real bug behind reverse proxies that forward these headers.
//
// Try: GET /admin/metrics  with header  X-Forwarded-For: 127.0.0.1
// =============================================================================
const express = require('express');
const { FLAGS } = require('../flags');

const router = express.Router();

// Parses the "client IP" the same naive way a lot of real code does: take the
// first value of X-Forwarded-For, fall back to X-Real-IP, then socket address.
function naiveClientIp(req) {
  const xff = (req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  if (xff) return xff;
  if (req.headers['x-real-ip']) return String(req.headers['x-real-ip']).trim();
  return req.socket?.remoteAddress || '';
}

const INTERNAL_IPS = new Set(['127.0.0.1', '::1', 'localhost']);

router.get('/admin/metrics', (req, res) => {
  const clientIp = naiveClientIp(req);

  // VULNERABLE: access control decision based on a header the client controls.
  if (!INTERNAL_IPS.has(clientIp)) {
    return res.status(403).json({
      error: 'Forbidden: this endpoint is restricted to internal/localhost clients.',
      seenClientIp: clientIp,
      hint: 'The server decided your IP from a request header. What if you set that header yourself?',
    });
  }

  res.json({
    message: `Internal metrics unlocked for ${clientIp}`,
    metrics: { uptimeSec: Math.round(process.uptime()), activeSessions: 3, pendingJobs: 0 },
    flag: FLAGS['a01-header-spoof-admin'],
  });
});

module.exports = router;
