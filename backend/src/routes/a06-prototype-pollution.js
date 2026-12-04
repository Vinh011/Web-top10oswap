// =============================================================================
// A06:2021 – Vulnerable and Outdated Components
// Challenge: Prototype pollution via an old, vulnerable lodash version
//
// THE BUG: this route deep-merges user-controlled JSON into a settings
// object using lodash@4.17.4's `_.merge`. Versions of lodash before 4.17.11
// are vulnerable to prototype pollution (CVE-2018-3721 / CVE-2019-10744):
// a payload containing a "__proto__" key lets an attacker write properties
// onto Object.prototype itself, affecting every plain object in the process
// from then on — a real, documented RCE-adjacent vulnerability class.
//
// Run `npm audit` inside the backend container to see this flagged for real.
//
// Try:
//   POST /update-profile  { "settings": { "__proto__": { "isAdmin": true } } }
//   GET  /check-admin
// =============================================================================
const express = require('express');
const _ = require('lodash'); // pinned to 4.17.4 on purpose, see package.json
const { FLAGS } = require('../flags');

const router = express.Router();

router.post('/update-profile', (req, res) => {
  const { settings } = req.body || {};
  const defaultProfile = { theme: 'dark', notifications: true };

  // VULNERABLE: merging untrusted JSON with an old lodash lets "__proto__"
  // keys climb onto Object.prototype instead of the target object.
  const merged = _.merge({}, defaultProfile, settings || {});

  res.json({ profile: merged });
});

router.get('/check-admin', (req, res) => {
  // A brand-new, completely unrelated plain object. If Object.prototype was
  // polluted above, it will still show isAdmin === true here.
  const freshObject = {};
  const isAdmin = freshObject.isAdmin === true;
  res.json({
    freshObjectIsAdmin: isAdmin,
    flag: isAdmin ? FLAGS['a06-prototype-pollution'] : undefined,
  });
});

module.exports = router;
