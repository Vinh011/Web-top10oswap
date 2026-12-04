// =============================================================================
// A08:2021 – Software and Data Integrity Failures
// Challenge: Insecure deserialization -> remote code execution
//
// THE BUG: the server accepts a serialized "profile" string from the client
// and passes it straight to node-serialize's `unserialize()` with no
// signature/integrity check on the data. node-serialize (CVE-2017-5941)
// treats any string value matching `_$$ND_FUNC$$_<code>` as a live function
// literal and eval()s it — so an attacker-supplied "profile" can execute
// arbitrary code on the server the instant it's deserialized. This is the
// canonical illustration of "never deserialize untrusted data without
// verifying its integrity" (A08).
//
// A flag file is dropped at /app/flags/a08-insecure-deserialization.txt on
// startup. Example payload for the `profile` field:
//
//   {"rce":"_$$ND_FUNC$$_function(){return require('child_process').execSync('cat /app/flags/a08-insecure-deserialization.txt').toString();}()"}
//
// (the whole object above is itself sent JSON.stringify'd as the `profile`
// string in the request body — see the hints / example payload buttons)
// =============================================================================
const express = require('express');
const serialize = require('node-serialize'); // pinned to 0.0.4, see package.json
const { FLAGS } = require('../flags');

const router = express.Router();

router.post('/profile', (req, res) => {
  const { profile } = req.body || {};
  if (!profile || typeof profile !== 'string') {
    return res.status(400).json({ error: 'profile (a serialized string) is required' });
  }

  try {
    // VULNERABLE: no integrity check (e.g. HMAC signature) on `profile`
    // before trusting and deserializing it.
    const obj = serialize.unserialize(profile);
    const dump = JSON.stringify(obj);
    const gotFlag = dump.includes(FLAGS['a08-insecure-deserialization']);
    res.json({ received: obj, flag: gotFlag ? FLAGS['a08-insecure-deserialization'] : undefined });
  } catch (err) {
    res.status(400).json({ error: 'Deserialization failed', detail: err.message });
  }
});

module.exports = router;
