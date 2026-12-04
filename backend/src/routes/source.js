const express = require('express');
const fs = require('fs');
const path = require('path');

const router = express.Router();

// Fixed whitelist (challengeId -> filename) so this "view source" feature
// can never be turned into a path-traversal / arbitrary file read itself —
// it's a teaching aid, not one of the labs.
const SOURCE_MAP = {
  'a01-idor': 'a01-idor.js',
  'a01-broken-access': 'a01-broken-access.js',
  'a01-mass-assignment': 'a01-mass-assignment.js',
  'a01-header-spoof-admin': 'a01-header-spoof-admin.js',
  'a02-crypto-md5': 'a02-crypto-md5.js',
  'a02-jwt-weak-secret': 'a02-jwt-weak-secret.js',
  'a02-base64-token': 'a02-base64-token.js',
  'a02-cipher-bitflip': 'a02-cipher-bitflip.js',
  'a03-sqli-login': 'a03-sqli-login.js',
  'a03-cmd-injection': 'a03-cmd-injection.js',
  'a03-sqli-union': 'a03-sqli-union.js',
  'a03-sqli-blind': 'a03-sqli-blind.js',
  'a04-forgot-password-otp': 'a04-forgot-password-otp.js',
  'a04-negative-quantity': 'a04-negative-quantity.js',
  'a04-price-tampering': 'a04-price-tampering.js',
  'a04-workflow-bypass': 'a04-workflow-bypass.js',
  'a05-exposed-env': 'a05-exposed-env.js',
  'a05-debug-stacktrace': 'a05-debug-stacktrace.js',
  'a05-cors-misconfig': 'a05-cors-misconfig.js',
  'a06-prototype-pollution': 'a06-prototype-pollution.js',
  'a06-cve-identification': 'a06-cve-identification.js',
  'a06-lodash-template-rce': 'a06-lodash-template-rce.js',
  'a07-brute-force-login': 'a07-brute-force-login.js',
  'a07-session-fixation': 'a07-session-fixation.js',
  'a07-predictable-reset-token': 'a07-predictable-reset-token.js',
  'a08-insecure-deserialization': 'a08-insecure-deserialization.js',
  'a08-unsigned-blob': 'a08-unsigned-blob.js',
  'a08-client-hmac-key': 'a08-client-hmac-key.js',
  'a09-logging-monitoring': 'a09-logging-monitoring.js',
  'a09-log-injection': 'a09-log-injection.js',
  'a09-incident-triage': 'a09-incident-triage.js',
  'a10-ssrf-fetch-image': 'a10-ssrf.js',
  'a10-ssrf-localhost': 'a10-ssrf-localhost.js',
  'a10-ssrf-filter-bypass': 'a10-ssrf-filter-bypass.js',
};

router.get('/:challengeId', (req, res) => {
  const filename = SOURCE_MAP[req.params.challengeId];
  if (!filename) return res.status(404).json({ error: 'No source available for this challenge id' });

  fs.readFile(path.join(__dirname, filename), 'utf8', (err, content) => {
    if (err) return res.status(500).json({ error: 'Could not read source file' });
    res.json({ filename, content });
  });
});

module.exports = router;
