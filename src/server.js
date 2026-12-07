'use strict';

// Static server for the Welcome site. Serves a fixed allow-list of files from
// the site folder on 127.0.0.1 only, using Node.js built-in modules.

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const HOST = '127.0.0.1';
const DEFAULT_PORT = 3000;
const DEFAULT_SITE_DIR = path.join(__dirname, 'site');

const HTML = 'text/html; charset=utf-8';
const CSS = 'text/css; charset=utf-8';
const TEXT = 'text/plain; charset=utf-8';

// Request path -> file in the site folder. Anything not listed is a 404
// before any file is touched.
const ROUTES = Object.freeze({
  '/': Object.freeze({ file: 'index.html', type: HTML }),
  '/index.html': Object.freeze({ file: 'index.html', type: HTML }),
  '/personal-information.html': Object.freeze({ file: 'personal-information.html', type: HTML }),
  '/contact-information.html': Object.freeze({ file: 'contact-information.html', type: HTML }),
  '/hobby.html': Object.freeze({ file: 'hobby.html', type: HTML }),
  '/styles.css': Object.freeze({ file: 'styles.css', type: CSS }),
});

const SECURITY_HEADERS = Object.freeze({
  'Content-Security-Policy':
    "default-src 'none'; style-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
});

const NOT_FOUND = 'Not Found';
const SERVER_ERROR = 'Internal Server Error';
const BAD_REQUEST = 'Bad Request';

// The reply to a request Node's HTTP parser rejects before the handler runs,
// written straight to the socket; it carries the same security headers.
const BAD_REQUEST_RESPONSE = [
  'HTTP/1.1 400 Bad Request',
  ...Object.entries(SECURITY_HEADERS).map(([name, value]) => `${name}: ${value}`),
  `Content-Type: ${TEXT}`,
  `Content-Length: ${Buffer.byteLength(BAD_REQUEST)}`,
  'Connection: close',
  '',
  BAD_REQUEST,
].join('\r\n');

function defaultLogError(message) {
  console.error(message);
}

// Returns the route for a request URL, ignoring the query string, or null.
function findRoute(url) {
  const raw = typeof url === 'string' ? url : '';
  const queryStart = raw.indexOf('?');
  const pathname = queryStart === -1 ? raw : raw.slice(0, queryStart);
  return Object.hasOwn(ROUTES, pathname) ? ROUTES[pathname] : null;
}

function send(res, status, contentType, body) {
  res.writeHead(status, {
    ...SECURITY_HEADERS,
    'Content-Type': contentType,
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

function sendServerError(res) {
  if (res.headersSent) {
    res.destroy();
    return;
  }
  send(res, 500, TEXT, SERVER_ERROR);
}

// Malformed request: answer with the fixed 400 (no request data echoed), or
// drop the connection if it can no longer be written to.
function handleClientError(err, socket) {
  if (err.code === 'ECONNRESET' || !socket.writable) {
    socket.destroy();
    return;
  }
  socket.end(BAD_REQUEST_RESPONSE);
}

function createServer({ siteDir = DEFAULT_SITE_DIR, logError = defaultLogError } = {}) {
  const server = http.createServer((req, res) => {
    try {
      const route = findRoute(req.url);
      if (!route) {
        send(res, 404, TEXT, NOT_FOUND);
        return;
      }
      fs.readFile(path.join(siteDir, route.file), (err, data) => {
        if (err) {
          if (err.code === 'ENOENT') {
            send(res, 404, TEXT, NOT_FOUND);
            return;
          }
          logError(`Failed to read site file ${route.file}: ${err.code || 'UNKNOWN'}`);
          sendServerError(res);
          return;
        }
        send(res, 200, route.type, data);
      });
    } catch (err) {
      logError(`Request handling failed: ${err.code || err.name || 'UNKNOWN'}`);
      sendServerError(res);
    }
  });
  server.on('clientError', handleClientError);
  return server;
}

// Reads the PORT setting: unset or empty means the default; otherwise a whole
// number from 0 to 65535.
function resolvePort(value) {
  if (value === undefined || value === '') {
    return DEFAULT_PORT;
  }
  const text = String(value).trim();
  if (!/^\d+$/.test(text)) {
    throw new Error(`Invalid PORT "${value}": expected a whole number from 0 to 65535`);
  }
  const port = Number(text);
  if (port > 65535) {
    throw new Error(`Invalid PORT "${value}": expected a whole number from 0 to 65535`);
  }
  return port;
}

function start({
  port = resolvePort(process.env.PORT),
  siteDir = DEFAULT_SITE_DIR,
  log = console.log,
  logError = defaultLogError,
} = {}) {
  const server = createServer({ siteDir, logError });
  server.on('error', (err) => {
    logError(`Server could not start on ${HOST}:${port}: ${err.code || 'UNKNOWN'}`);
    process.exitCode = 1;
  });
  server.listen(port, HOST, () => {
    log(`Serving on http://${HOST}:${server.address().port}/`);
  });
  return server;
}

module.exports = {
  HOST,
  DEFAULT_PORT,
  DEFAULT_SITE_DIR,
  ROUTES,
  SECURITY_HEADERS,
  createServer,
  resolvePort,
  start,
};

if (require.main === module) {
  try {
    start();
  } catch (err) {
    defaultLogError(err.message);
    process.exitCode = 1;
  }
}
