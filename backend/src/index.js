const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const { FLAGS } = require('./flags');
const { mountExposedStatic } = require('./routes/a05-exposed-env');

const app = express();
app.set('trust proxy', true);

app.use(cors({ origin: true, credentials: true }));
app.use(cookieParser());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Drop flag files used by the command-injection and insecure-deserialization
// labs so an attacker who achieves real code/command execution has
// something concrete to `cat`.
const flagsDir = path.join(__dirname, '../flags');
fs.mkdirSync(flagsDir, { recursive: true });
fs.writeFileSync(path.join(flagsDir, 'a03-cmd-injection.txt'), FLAGS['a03-cmd-injection'] + '\n');
fs.writeFileSync(path.join(flagsDir, 'a08-insecure-deserialization.txt'), FLAGS['a08-insecure-deserialization'] + '\n');
fs.writeFileSync(path.join(flagsDir, 'a06-lodash-template-rce.txt'), FLAGS['a06-lodash-template-rce'] + '\n');

// A05 lab: misconfigured static file serving (dotfiles allowed).
mountExposedStatic(app);

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/source', require('./routes/source'));
app.use('/api/progress', require('./routes/progress'));

app.use('/api/challenges/a01-idor', require('./routes/a01-idor'));
app.use('/api/challenges/a01-broken-access', require('./routes/a01-broken-access'));
app.use('/api/challenges/a01-mass-assignment', require('./routes/a01-mass-assignment'));
app.use('/api/challenges/a01-header-spoof-admin', require('./routes/a01-header-spoof-admin'));
app.use('/api/challenges/a02-crypto-md5', require('./routes/a02-crypto-md5'));
app.use('/api/challenges/a02-jwt-weak-secret', require('./routes/a02-jwt-weak-secret'));
app.use('/api/challenges/a02-base64-token', require('./routes/a02-base64-token'));
app.use('/api/challenges/a02-cipher-bitflip', require('./routes/a02-cipher-bitflip'));
app.use('/api/challenges/a03-sqli-login', require('./routes/a03-sqli-login'));
app.use('/api/challenges/a03-cmd-injection', require('./routes/a03-cmd-injection'));
app.use('/api/challenges/a03-sqli-union', require('./routes/a03-sqli-union'));
app.use('/api/challenges/a03-sqli-blind', require('./routes/a03-sqli-blind'));
app.use('/api/challenges/a04-forgot-password-otp', require('./routes/a04-forgot-password-otp'));
app.use('/api/challenges/a04-negative-quantity', require('./routes/a04-negative-quantity'));
app.use('/api/challenges/a04-price-tampering', require('./routes/a04-price-tampering'));
app.use('/api/challenges/a04-workflow-bypass', require('./routes/a04-workflow-bypass'));
app.use('/api/challenges/a05-debug-stacktrace', require('./routes/a05-debug-stacktrace'));
app.use('/api/challenges/a05-cors-misconfig', require('./routes/a05-cors-misconfig'));
app.use('/api/challenges/a06-prototype-pollution', require('./routes/a06-prototype-pollution'));
app.use('/api/challenges/a06-cve-identification', require('./routes/a06-cve-identification'));
app.use('/api/challenges/a06-lodash-template-rce', require('./routes/a06-lodash-template-rce'));
app.use('/api/challenges/a07-brute-force-login', require('./routes/a07-brute-force-login'));
app.use('/api/challenges/a07-session-fixation', require('./routes/a07-session-fixation'));
app.use('/api/challenges/a07-predictable-reset-token', require('./routes/a07-predictable-reset-token'));
app.use('/api/challenges/a08-insecure-deserialization', require('./routes/a08-insecure-deserialization'));
app.use('/api/challenges/a08-unsigned-blob', require('./routes/a08-unsigned-blob'));
app.use('/api/challenges/a08-client-hmac-key', require('./routes/a08-client-hmac-key'));
app.use('/api/challenges/a09-logging-monitoring', require('./routes/a09-logging-monitoring'));
app.use('/api/challenges/a09-log-injection', require('./routes/a09-log-injection'));
app.use('/api/challenges/a09-incident-triage', require('./routes/a09-incident-triage'));
app.use('/api/challenges/a10-ssrf-fetch-image', require('./routes/a10-ssrf'));
app.use('/api/challenges/a10-ssrf-localhost', require('./routes/a10-ssrf-localhost'));
app.use('/api/challenges/a10-ssrf-filter-bypass', require('./routes/a10-ssrf-filter-bypass'));

app.use((req, res) => res.status(404).json({ error: 'Not found' }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`VulnLab backend listening on :${PORT} (NODE_ENV=${process.env.NODE_ENV})`);
});
