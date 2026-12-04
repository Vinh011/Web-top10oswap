const express = require('express');
const { FLAGS } = require('../flags');

const router = express.Router();

// Progress itself is tracked client-side (localStorage) since VulnLab is a
// single-trainee local tool with no real user accounts of its own — this
// endpoint is just the source of truth for "is this flag actually correct?"
// so completion can't be faked by typing anything into the flag box.
router.post('/verify', (req, res) => {
  const { challengeId, flag } = req.body || {};
  if (!challengeId || !flag) {
    return res.status(400).json({ error: 'challengeId and flag are required' });
  }
  const expected = FLAGS[challengeId];
  if (!expected) {
    return res.status(404).json({ error: `Unknown challengeId: ${challengeId}` });
  }
  res.json({ correct: flag.trim() === expected });
});

module.exports = router;
