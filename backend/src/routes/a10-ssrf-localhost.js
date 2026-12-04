// =============================================================================
// A10:2021 – Server-Side Request Forgery (SSRF)
// Challenge (Easy): SSRF to a loopback-only internal endpoint
//
// THE BUG: /fetch makes a server-side request to any URL you give it, with no
// restrictions. There is an internal metrics endpoint on THIS backend that
// only answers requests coming from loopback (127.0.0.0/8) — so you cannot
// hit it from your browser (that traffic arrives from the docker gateway, not
// localhost). But the backend fetching `http://localhost:5000/...` DOES come
// from loopback, so SSRF reaches it for you.
//
// Try: POST /fetch
//   { "url": "http://localhost:5000/api/challenges/a10-ssrf-localhost/internal/metrics" }
// =============================================================================
const express = require('express');
const { FLAGS } = require('../flags');

const router = express.Router();

// Uses the REAL TCP peer (not the spoofable X-Forwarded-For header).
function isLoopback(req) {
  const ip = req.socket?.remoteAddress || '';
  return ip === '::1' || ip.startsWith('127.') || ip.startsWith('::ffff:127.');
}

// VULNERABLE: fetches any client-supplied URL, no allowlist/denylist.
router.post('/fetch', async (req, res) => {
  const { url } = req.body || {};
  if (!url) return res.status(400).json({ error: 'url is required' });
  try {
    const upstream = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(5000) });
    const text = await upstream.text();
    const gotFlag = text.includes(FLAGS['a10-ssrf-localhost']);
    res.json({ requestedUrl: url, status: upstream.status, bodyPreview: text.slice(0, 2000), flag: gotFlag ? FLAGS['a10-ssrf-localhost'] : undefined });
  } catch (err) {
    res.status(502).json({ error: 'Upstream fetch failed', detail: err.message });
  }
});

// "Internal only" — answers only to loopback callers.
router.get('/internal/metrics', (req, res) => {
  if (!isLoopback(req)) {
    return res.status(403).json({ error: 'Internal endpoint: loopback clients only.', seenRemote: req.socket?.remoteAddress });
  }
  res.json({ internalMetrics: { cpu: '12%', mem: '340MB' }, flag: FLAGS['a10-ssrf-localhost'] });
});

module.exports = router;
