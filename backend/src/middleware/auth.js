const jwt = require('jsonwebtoken');

// Shared "app-wide" JWT secret. It's hardcoded and short-lived-free (tokens
// never expire) on purpose — that itself is part of the A02 / A07 lessons.
// It is intentionally NOT loaded from a cryptographically strong source.
const JWT_SECRET = process.env.JWT_SECRET || 'vulnlab-secret-2024';

// Verifies signature + shape only. Deliberately does NOT re-check the user's
// role against the database — several challenges (A01 broken access control)
// rely on routes that trust the token's claims at face value.
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ error: 'Missing Authorization: Bearer <token> header' });
  }
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token', detail: err.message });
  }
}

module.exports = { requireAuth, JWT_SECRET };
