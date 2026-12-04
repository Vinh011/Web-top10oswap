// Minimal "internal admin service" used only by the A10 SSRF lab.
// Zero dependencies on purpose (just Node's built-in http module) so the
// Dockerfile doesn't even need an npm install step.
//
// IMPORTANT: this container has NO published port in docker-compose.yml —
// it must stay unreachable from the host machine. It's only reachable from
// other containers on the docker network, which is exactly what the
// backend's vulnerable /fetch-image SSRF endpoint can be tricked into doing.
const http = require('http');

const FLAG = process.env.INTERNAL_FLAG || 'FLAG{a10_ssrf_reached_internal_service}';
const PORT = process.env.PORT || 9090;

const server = http.createServer((req, res) => {
  res.setHeader('content-type', 'application/json');

  if (req.url === '/secret') {
    res.writeHead(200);
    res.end(JSON.stringify({
      message: 'You reached the internal-only admin service via SSRF!',
      flag: FLAG,
    }));
    return;
  }

  res.writeHead(200);
  res.end(JSON.stringify({
    service: 'internal-admin-service',
    note: 'This service has no published port — reachable only from inside the docker network. Try GET /secret (via SSRF, not directly).',
  }));
});

server.listen(PORT, () => {
  console.log(`internal-service listening on :${PORT} (docker-network only, no host port published)`);
});
