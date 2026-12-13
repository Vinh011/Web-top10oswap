export const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:5000';

// Generic request helper used by the in-app HTTP console. Deliberately thin
// and permissive (it will send whatever method/path/body/headers the
// trainee types) since the whole point of the console is to let them craft
// raw, possibly malicious requests by hand.
async function request(method, path, { body, headers } = {}) {
  const start = performance.now();
  const url = /^https?:\/\//i.test(path) ? path : `${API_BASE}${path}`;
  const canHaveBody = !['GET', 'HEAD'].includes(method.toUpperCase());

  const fetchHeaders = { 'Content-Type': 'application/json' };
  for (const [k, v] of Object.entries(headers || {})) {
    // Browsers strip custom `Origin` headers on window.fetch() (forbidden header name).
    // Forward it as X-Simulated-Origin so the A05 CORS lab works directly from the UI console.
    if (k.toLowerCase() === 'origin') {
      fetchHeaders['X-Simulated-Origin'] = v;
    } else {
      fetchHeaders[k] = v;
    }
  }

  let res;
  let raw = '';
  try {
    res = await fetch(url, {
      method,
      headers: fetchHeaders,
      body: canHaveBody && body ? body : undefined,
      credentials: 'include',
    });
    raw = await res.text();
  } catch (err) {
    return {
      ok: false,
      error: true,
      status: 0,
      statusText: 'Network error (is the backend running?)',
      durationMs: Math.round(performance.now() - start),
      headers: {},
      body: null,
      raw: String(err?.message || err),
      url,
      method,
    };
  }

  let parsed = null;
  try {
    parsed = raw ? JSON.parse(raw) : null;
  } catch {
    parsed = null;
  }

  const headersObj = {};
  res.headers.forEach((v, k) => {
    headersObj[k] = v;
  });

  return {
    ok: res.ok,
    error: false,
    status: res.status,
    statusText: res.statusText,
    durationMs: Math.round(performance.now() - start),
    headers: headersObj,
    body: parsed !== null ? parsed : raw,
    raw,
    url,
    method,
  };
}

export const api = {
  base: API_BASE,
  request,
  getSource: (challengeId) => request('GET', `/api/source/${challengeId}`),
  verifyFlag: (challengeId, flag) =>
    request('POST', '/api/progress/verify', { body: JSON.stringify({ challengeId, flag }) }),
};
