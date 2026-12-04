// =============================================================================
// A02:2021 – Cryptographic Failures
// Challenge (Hard): Malleable ciphertext — static-IV AES-CTR with no integrity
//
// THE BUG: session tokens are AES-256-CTR encrypted with a FIXED key AND a
// FIXED IV (nonce reuse), and there is NO MAC/authentication. Two separate
// crypto failures combine:
//   1. Reusing the same IV in CTR means every token uses the SAME keystream.
//   2. CTR (like any stream cipher) is bit-by-bit malleable, and without a
//      MAC the server can't tell a tampered ciphertext from a real one.
// Because the plaintext layout is known ("role=guest&id=10"), an attacker can
// XOR the ciphertext bytes under "guest" with ("guest" XOR "admin") to flip
// the decrypted role to "admin" — a classic bit-flipping attack.
//
// Note: "guest" and "admin" are both 5 bytes, so the flip needs no length
// change. Do it at the hex level (positions of the 5 role bytes).
//
// Try: GET /token            -> { token, plaintextFormat }
//      flip bytes 5..9 of the decoded ciphertext, resubmit:
//      POST /account { "token": "<your tampered hex>" }
// =============================================================================
const express = require('express');
const crypto = require('crypto');
const { FLAGS } = require('../flags');

const router = express.Router();

// VULNERABLE: a hardcoded key AND a hardcoded IV. The IV must be unique per
// message for CTR to be safe; reusing it turns CTR into a fixed keystream.
const KEY = crypto.createHash('sha256').update('vulnlab-static-cipher-key').digest(); // 32 bytes
const STATIC_IV = Buffer.alloc(16, 7); // same IV every time -> keystream reuse

function enc(plaintext) {
  const c = crypto.createCipheriv('aes-256-ctr', KEY, STATIC_IV);
  return Buffer.concat([c.update(Buffer.from(plaintext, 'utf8')), c.final()]).toString('hex');
}
function dec(hex) {
  const d = crypto.createDecipheriv('aes-256-ctr', KEY, STATIC_IV);
  return Buffer.concat([d.update(Buffer.from(hex, 'hex')), d.final()]).toString('utf8');
}

router.get('/token', (req, res) => {
  const plaintext = 'role=guest&id=10';
  res.json({
    message: 'Here is your low-privilege session token (AES-CTR, hex).',
    token: enc(plaintext),
    plaintextFormat: plaintext,
    hint: 'No MAC, and the IV never changes. The 5 role bytes start at offset 5.',
  });
});

router.post('/account', (req, res) => {
  const { token } = req.body || {};
  if (!token) return res.status(400).json({ error: 'token (hex) is required' });

  let plaintext;
  try {
    plaintext = dec(token); // VULNERABLE: decrypts and trusts; no integrity verification.
  } catch (err) {
    return res.status(400).json({ error: 'Could not decrypt token', detail: err.message });
  }

  const match = /(?:^|&)role=([^&]*)/.exec(plaintext);
  const role = match ? match[1] : '(none)';
  if (role === 'admin') {
    return res.json({ message: 'Admin session accepted.', decrypted: plaintext, flag: FLAGS['a02-cipher-bitflip'] });
  }
  res.json({ message: `Decrypted role is "${role}".`, decrypted: plaintext });
});

module.exports = router;
