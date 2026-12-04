// =============================================================================
// A10:2021 – Server-Side Request Forgery (SSRF)
// Challenge (Hard): Bypassing a naive SSRF denylist
//
// THE BUG: /fetch-safe TRIES to block SSRF with a string denylist — it
// rejects URLs whose host contains "localhost", "127.0.0.1" or
// "internal-service". But a denylist of literal strings is trivially bypassed
// because many different host spellings all resolve to loopback:
//     http://0.0.0.0:5000        (connects to localhost on Linux)
//     http://127.0.0.2:5000      (still 127.0.0.0/8 loopback, != "127.0.0.1")
// Reach the internal admin endpoint on THIS backend despite the filter.
//
// Try: POST /fetch-safe
//   { "url": "http://0.0.0.0:5000/api/challenges/a10-ssrf-filter-bypass/internal/admin" }
// =============================================================================
const express = require('express');
const { FLAGS } = require('../flags');

const router = express.Router();

function isLoopback(req) {
  const ip = req.socket?.remoteAddress || '';
  return ip === '::1' || ip.startsWith('127.') || ip.startsWith('::ffff:127.');
}

// VULNERABLE: blocklist of literal substrings — misses equivalent host forms.
const BLOCKED = ['localhost', '127.0.0.1', 'internal-service'];

router.post('/fetch-safe', async (req, res) => {
  const { url } = req.body || {};
  if (!url) return res.status(400).json({ error: 'url is required' });

  let host = '';
  try {
    host = new URL(url).hostname.toLowerCase();
  } catch (err) {
    return res.status(400).json({ error: 'Invalid URL', detail: err.message });
  }

  if (BLOCKED.some((b) => host.includes(b))) {
    return res.status(403).json({ error: `Blocked host "${host}" (SSRF denylist).`, blockedList: BLOCKED });
  }

  try {
    const upstream = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(5000) });
    const text = await upstream.text();
    const gotFlag = text.includes(FLAGS['a10-ssrf-filter-bypass']);
    res.json({ requestedUrl: url, resolvedHost: host, status: upstream.status, bodyPreview: text.slice(0, 2000), flag: gotFlag ? FLAGS['a10-ssrf-filter-bypass'] : undefined });
  } catch (err) {
    res.status(502).json({ error: 'Upstream fetch failed', detail: err.message });
  }
});

router.get('/internal/admin', (req, res) => {
  if (!isLoopback(req)) {
    return res.status(403).json({ error: 'Internal endpoint: loopback clients only.', seenRemote: req.socket?.remoteAddress });
  }
  res.json({ internalAdmin: { pendingApprovals: 2 }, flag: FLAGS['a10-ssrf-filter-bypass'] });
});

module.exports = router;
