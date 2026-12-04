// =============================================================================
// A06:2021 – Vulnerable and Outdated Components
// Challenge (Medium): Dangerous use of an outdated component (lodash template)
//
// THE BUG: /render passes a user-supplied string straight into lodash's
// `_.template()` — which COMPILES the string into JavaScript (via Function)
// and executes it. With attacker-controlled template text this is server-side
// template injection leading to RCE. It's made worse by pinning an old lodash
// (4.17.4) whose risks are well documented. Template engines must NEVER be
// fed untrusted template source.
//
// Try: POST /render
//   { "template": "<%= global.process.mainModule.require('child_process').execSync('cat /app/flags/a06-lodash-template-rce.txt') %>" }
// =============================================================================
const express = require('express');
const _ = require('lodash');
const { FLAGS } = require('../flags');

const router = express.Router();

router.post('/render', (req, res) => {
  const { template = '', data = {} } = req.body || {};
  if (!template) return res.status(400).json({ error: 'template is required' });

  try {
    // VULNERABLE: compiling+running untrusted template source.
    const compiled = _.template(template);
    const output = compiled(data);
    const gotFlag = typeof output === 'string' && output.includes(FLAGS['a06-lodash-template-rce']);
    res.json({ output, flag: gotFlag ? FLAGS['a06-lodash-template-rce'] : undefined });
  } catch (err) {
    res.status(500).json({ error: 'Template render failed', detail: err.message });
  }
});

module.exports = router;
