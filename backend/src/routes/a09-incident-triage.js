// =============================================================================
// A09:2021 – Security Logging and Monitoring Failures
// Challenge (Hard): Incident triage — find the breach hidden in the logs
//
// THE LESSON (the flip side of A09): logs are only useful if someone can
// actually detect the attack in them. /access-logs returns a realistic,
// noisy auth log. Buried in it is ONE attacker: an IP that failed to log in
// against the `admin` account many times and then SUCCEEDED — a successful
// brute-force / credential-stuffing breach. Every other IP is benign noise.
//
// Correlate the entries, find the attacker's IP, and report it:
//   GET  /access-logs
//   POST /report-incident { "ip": "<the attacker IP>" }
// =============================================================================
const express = require('express');
const { FLAGS } = require('../flags');

const router = express.Router();

const ATTACKER_IP = '203.0.113.37';

// Deterministic, generated once. Lots of benign single logins + one IP that
// brute-forces admin (many FAIL then one SUCCESS).
function buildLogs() {
  const logs = [];
  const benignIps = ['198.51.100.10', '198.51.100.22', '192.0.2.5', '192.0.2.88', '198.51.100.7', '192.0.2.44'];
  const users = ['alice', 'bob', 'shopper', 'victim'];
  let t = Date.parse('2026-10-09T08:00:00Z');
  const step = () => new Date((t += 37000)).toISOString();

  // Benign traffic.
  for (let i = 0; i < 24; i++) {
    const ip = benignIps[i % benignIps.length];
    const user = users[i % users.length];
    logs.push({ ts: step(), ip, user, event: 'login', status: i % 7 === 0 ? 'FAIL' : 'SUCCESS' });
  }
  // The attack, interleaved: 12 failures against admin, then a success.
  for (let i = 0; i < 12; i++) {
    logs.push({ ts: step(), ip: ATTACKER_IP, user: 'admin', event: 'login', status: 'FAIL' });
    if (i % 3 === 0) {
      const ip = benignIps[i % benignIps.length];
      logs.push({ ts: step(), ip, user: users[i % users.length], event: 'login', status: 'SUCCESS' });
    }
  }
  logs.push({ ts: step(), ip: ATTACKER_IP, user: 'admin', event: 'login', status: 'SUCCESS' });
  // A bit more benign noise after the breach.
  for (let i = 0; i < 6; i++) {
    logs.push({ ts: step(), ip: benignIps[i % benignIps.length], user: users[i % users.length], event: 'login', status: 'SUCCESS' });
  }
  return logs;
}

const LOGS = buildLogs();

router.get('/access-logs', (req, res) => {
  res.json({
    count: LOGS.length,
    logs: LOGS,
    hint: 'Group by IP. Which IP has many FAILs against one account followed by a SUCCESS?',
  });
});

router.post('/report-incident', (req, res) => {
  const { ip = '' } = req.body || {};
  const correct = String(ip).trim() === ATTACKER_IP;
  res.json({
    reportedIp: ip,
    correct,
    flag: correct ? FLAGS['a09-incident-triage'] : undefined,
    note: correct
      ? 'Correct — that IP brute-forced the admin account and eventually succeeded.'
      : 'That is not the attacker. Look for repeated FAILs on the same account from one IP, then a SUCCESS.',
  });
});

module.exports = router;
