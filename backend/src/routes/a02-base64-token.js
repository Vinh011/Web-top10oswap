// =============================================================================
// A02:2021 – Cryptographic Failures
// Challenge (Easy): "Encoding is not encryption" — tamperable base64 token
//
// THE BUG: the server issues a session token that is just base64 of a JSON
// object { user, role }. There is no signature or encryption, so anyone can
// decode it, flip "role":"user" to "role":"admin", re-encode, and send it
// back. The server trusts whatever the decoded token says.
//
// Try: GET /login         -> get a token
//      base64-decode it, change role to "admin", base64-encode again
//      GET /account  with header  X-Session-Token: <your tampered token>
// =============================================================================
const express = require('express');
const { FLAGS } = require('../flags');

const router = express.Router();

function encodeToken(obj) {
  return Buffer.from(JSON.stringify(obj), 'utf8').toString('base64');
}
function decodeToken(token) {
  return JSON.parse(Buffer.from(token, 'base64').toString('utf8'));
}

router.get('/login', (req, res) => {
  // A normal low-privilege session token.
  const token = encodeToken({ user: 'alice', role: 'user' });
  res.json({
    message: 'Logged in as alice. Here is your session token (base64).',
    token,
    hint: 'Decode it — notice there is no signature protecting it.',
  });
});

router.get('/account', (req, res) => {
  const token = req.headers['x-session-token'];
  if (!token) return res.status(401).json({ error: 'Missing X-Session-Token header' });

  let claims;
  try {
    claims = decodeToken(token); // VULNERABLE: trusts decoded content, no integrity check.
  } catch (err) {
    return res.status(400).json({ error: 'Malformed token', detail: err.message });
  }

  if (claims.role === 'admin') {
    return res.json({
      message: `Welcome admin ${claims.user || '(tampered)'}!`,
      claims,
      flag: FLAGS['a02-base64-token'],
    });
  }
  res.json({ message: `Hello ${claims.user}, your role is "${claims.role}".`, claims });
});

module.exports = router;
