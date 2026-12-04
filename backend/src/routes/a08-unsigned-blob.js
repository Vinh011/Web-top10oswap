// =============================================================================
// A08:2021 – Software and Data Integrity Failures
// Challenge (Easy): Signature present but never verified
//
// THE BUG: a "license" blob is a base64 JSON object that even carries a `sig`
// field — so it LOOKS integrity-protected. But /activate decodes it and
// trusts `plan` directly, never actually verifying the signature. An attacker
// simply flips plan to "enterprise" (and can leave the sig untouched or
// garbage). Data whose integrity is assumed but not checked is the heart of
// A08.
//
// Try: GET /license           -> a base64 "free" license blob
//      decode, change "plan":"free" to "plan":"enterprise", re-encode
//      POST /activate { "license": "<your tampered blob>" }
// =============================================================================
const express = require('express');
const { FLAGS } = require('../flags');

const router = express.Router();

function encode(obj) {
  return Buffer.from(JSON.stringify(obj), 'utf8').toString('base64');
}

router.get('/license', (req, res) => {
  const license = { user: 'alice', plan: 'free', sig: 'a1b2c3d4e5f6' };
  res.json({
    message: 'Your current license (base64).',
    license: encode(license),
    hint: 'It has a sig field... but does the server check it?',
  });
});

router.post('/activate', (req, res) => {
  const { license } = req.body || {};
  if (!license) return res.status(400).json({ error: 'license is required' });

  let obj;
  try {
    obj = JSON.parse(Buffer.from(license, 'base64').toString('utf8'));
  } catch (err) {
    return res.status(400).json({ error: 'Malformed license', detail: err.message });
  }

  // VULNERABLE: obj.sig is completely ignored — no HMAC/signature verification.
  if (obj.plan === 'enterprise') {
    return res.json({
      message: 'Enterprise features unlocked!',
      activated: obj,
      flag: FLAGS['a08-unsigned-blob'],
    });
  }
  res.json({ message: `Activated "${obj.plan}" plan.`, activated: obj });
});

module.exports = router;
