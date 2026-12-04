// =============================================================================
// A10:2021 – Server-Side Request Forgery (SSRF)
// Challenge: "Load an image from a URL" feature with no allowlist
//
// THE BUG: /fetch-image makes a server-side HTTP request to whatever URL the
// client provides, with no allowlist/denylist for internal hosts. The
// backend container sits on the same docker network as `internal-service`,
// which has NO published port — it is unreachable directly from your host
// machine/browser. The only way to reach it is by making the BACKEND fetch
// it on your behalf, which is exactly what SSRF does.
//
// Try: POST /fetch-image  { "url": "http://internal-service:9090/secret" }
// =============================================================================
const express = require('express');
const { FLAGS } = require('../flags');

const router = express.Router();

// VULNERABLE: no allowlist, no denylist, no check against internal hostnames
// or IP ranges (127.0.0.0/8, 169.254.169.254, docker-internal DNS names...).
router.post('/fetch-image', async (req, res) => {
  const { url } = req.body || {};
  if (!url) return res.status(400).json({ error: 'url is required' });

  try {
    const upstream = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(5000) });
    const contentType = upstream.headers.get('content-type') || '';
    const text = await upstream.text();
    const gotFlag = text.includes(FLAGS['a10-ssrf-fetch-image']);
    res.json({
      requestedUrl: url,
      status: upstream.status,
      contentType,
      bodyPreview: text.slice(0, 2000),
      flag: gotFlag ? FLAGS['a10-ssrf-fetch-image'] : undefined,
    });
  } catch (err) {
    res.status(502).json({ error: 'Upstream fetch failed', detail: err.message });
  }
});

module.exports = router;
