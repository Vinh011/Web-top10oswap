// =============================================================================
// A03:2021 – Injection
// Challenge: OS Command Injection via a "ping this host" diagnostic feature
//
// THE BUG: user input is concatenated straight into a shell command passed
// to child_process.exec(). Shell metacharacters (;, &&, |, `` ` ``, $()) let
// an attacker run arbitrary commands on the backend container.
// A flag file is dropped at /app/flags/a03-cmd-injection.txt on startup —
// read it with something like: 127.0.0.1 ; cat /app/flags/a03-cmd-injection.txt
// =============================================================================
const express = require('express');
const { exec } = require('child_process');
const { FLAGS } = require('../flags');

const router = express.Router();

router.post('/ping', (req, res) => {
  const { host = '' } = req.body || {};
  if (!host) return res.status(400).json({ error: 'host is required' });

  // VULNERABLE: string concatenation into a shell command.
  const command = `ping -c 1 -W 2 ${host}`;

  exec(command, { timeout: 5000, maxBuffer: 1024 * 256 }, (error, stdout, stderr) => {
    const output = [stdout, stderr].filter(Boolean).join('\n');
    const gotFlag = output.includes('FLAG{');
    res.json({
      commandExecuted: command,
      output: output || (error ? error.message : ''),
      flag: gotFlag ? FLAGS['a03-cmd-injection'] : undefined,
    });
  });
});

module.exports = router;
