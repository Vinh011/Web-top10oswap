// =============================================================================
// A05:2021 – Security Misconfiguration
// Challenge: Exposed .env / .git via misconfigured static file serving
//
// THE BUG: this mounts a static file server with `dotfiles: 'allow'` at a
// public path, serving the whole `public/` folder verbatim — including
// dotfiles like `.env` and `.git/config`. This mirrors a very common real
// deployment mistake: pointing a web server's document root at the project
// directory instead of a dedicated `dist/`/`build/` folder, or leaving a
// static-file middleware's dotfile protection turned off.
//
// Try: GET /static/.env  and  GET /static/.git/config
// (decoy files live in backend/public/ — see that folder, nothing real).
// =============================================================================
const path = require('path');
const express = require('express');

function mountExposedStatic(app) {
  app.use(
    '/static',
    express.static(path.join(__dirname, '../../public'), {
      dotfiles: 'allow', // <-- the actual misconfiguration
    })
  );

  // Decoy .git/config served explicitly (rather than as a real nested .git
  // directory on disk, which would confuse git tooling on this very repo).
  app.get('/static/.git/config', (req, res) => {
    res.type('text/plain').sendFile(path.join(__dirname, '../../public/decoy-git-config.txt'));
  });
}

module.exports = { mountExposedStatic };
