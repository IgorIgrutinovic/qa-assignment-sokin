// Harness + reverse-proxy server (Node built-in, no deps).
//
// Two jobs on one port (http://localhost:3000):
//   1. GET /__embed      -> serves the local harness page (public/index.html)
//                           which contains <iframe id="site" src="/">.
//   2. everything else   -> reverse-proxies https://automationexercise.com,
//                           stripping X-Frame-Options / CSP so the iframe
//                           is allowed to render in ANY browser.
//
// Open:  http://localhost:3000/__embed
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, 'public');
const PORT = process.env.PORT || 3000;
const TARGET = 'https://automationexercise.com';
const SELF = `http://localhost:${PORT}`;

// Response headers we must NOT pass through verbatim.
const STRIP = new Set([
  'x-frame-options',           // the header that blocks framing
  'content-security-policy',   // may contain frame-ancestors
  'content-encoding',          // fetch already decoded the body
  'content-length',            // body size changes after rewrite
  'transfer-encoding',
  'connection',
  'strict-transport-security',
]);

async function serveHarness(res) {
  const html = await readFile(path.join(PUBLIC_DIR, 'index.html'));
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(html);
}

async function proxy(req, res) {
  const targetUrl = TARGET + req.url;

  // Forward the request body for non-GET/HEAD methods.
  let body;
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    body = Buffer.concat(chunks);
  }

  const fwd = { ...req.headers };
  delete fwd.host;
  delete fwd['accept-encoding']; // let fetch hand us a decoded body
  delete fwd['content-length'];
  delete fwd.connection;

  const upstream = await fetch(targetUrl, {
    method: req.method,
    headers: fwd,
    body,
    redirect: 'manual',
  });

  const out = {};
  upstream.headers.forEach((value, key) => {
    const k = key.toLowerCase();
    if (STRIP.has(k)) return;
    // Keep redirects pointing at our proxy, not the real origin.
    if (k === 'location') value = value.split(TARGET).join(SELF);
    out[key] = value;
  });

  const ct = upstream.headers.get('content-type') || '';
  if (ct.includes('text/html')) {
    // Rewrite absolute links so in-iframe navigation stays on the proxy.
    let text = await upstream.text();
    text = text.split('https://automationexercise.com').join(SELF)
               .split('http://automationexercise.com').join(SELF);
    res.writeHead(upstream.status, out);
    res.end(text);
  } else {
    const buf = Buffer.from(await upstream.arrayBuffer());
    res.writeHead(upstream.status, out);
    res.end(buf);
  }
}

const server = http.createServer(async (req, res) => {
  try {
    const pathname = new URL(req.url, SELF).pathname;
    if (pathname === '/__embed') {
      await serveHarness(res);
    } else {
      await proxy(req, res);
    }
  } catch (err) {
    res.writeHead(502, { 'Content-Type': 'text/plain' });
    res.end('Proxy error: ' + err.message);
  }
});

server.listen(PORT, () => {
  const harnessUrl = `${SELF}/__embed`;
  console.log(`Harness:  ${harnessUrl}`);
  console.log(`Proxy:    ${SELF}/  ->  ${TARGET}  (X-Frame-Options stripped)`);

  // `npm start` passes --open: launch the harness in the default browser.
  if (process.argv.includes('--open')) {
    const cmd =
      process.platform === 'win32' ? 'cmd' :
      process.platform === 'darwin' ? 'open' : 'xdg-open';
    const args = process.platform === 'win32' ? ['/c', 'start', '', harnessUrl] : [harnessUrl];
    spawn(cmd, args, { detached: true, stdio: 'ignore' }).unref();
    console.log(`Opening ${harnessUrl} in your browser...`);
  }
});
