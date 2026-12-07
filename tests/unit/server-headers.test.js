'use strict';

// Unit tests for Story 1.3 (ADO 750): security headers on every response.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const net = require('node:net');

const { HOST, SECURITY_HEADERS, createServer } = require('../../src/server.js');

const EXPECTED = {
  'content-security-policy':
    "default-src 'none'; style-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'no-referrer',
  'strict-transport-security': 'max-age=31536000; includeSubDomains',
};

function makeSiteDir() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'welcome-headers-'));
  fs.writeFileSync(path.join(dir, 'index.html'), '<!DOCTYPE html><title>Home</title>');
  fs.writeFileSync(path.join(dir, 'styles.css'), 'h1 { text-align: center; }');
  // A folder where a page should be makes its read fail (500).
  fs.mkdirSync(path.join(dir, 'hobby.html'));
  return dir;
}

async function withServer(fn) {
  const server = createServer({ siteDir: makeSiteDir(), logError: () => {} });
  await new Promise((resolve) => server.listen(0, HOST, resolve));
  try {
    await fn(server.address().port, server);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

function get(port, urlPath) {
  return new Promise((resolve, reject) => {
    http
      .get({ host: HOST, port, path: urlPath }, (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks).toString('utf8') }));
      })
      .on('error', reject);
  });
}

// Writes raw bytes to the server and resolves with everything it sends back.
function rawRequest(port, bytes) {
  return new Promise((resolve, reject) => {
    const socket = net.connect(port, HOST, () => socket.write(bytes));
    const chunks = [];
    socket.on('data', (c) => chunks.push(c));
    socket.on('end', () => resolve(Buffer.concat(chunks).toString('latin1')));
    socket.on('error', reject);
  });
}

function parseRawResponse(text) {
  const [head, body] = text.split('\r\n\r\n');
  const [statusLine, ...lines] = head.split('\r\n');
  const headers = {};
  for (const line of lines) {
    const colon = line.indexOf(':');
    headers[line.slice(0, colon).trim().toLowerCase()] = line.slice(colon + 1).trim();
  }
  return { statusLine, headers, body };
}

function cspDirectives(value) {
  const directives = {};
  for (const part of value.split(';')) {
    const [name, ...sources] = part.trim().split(/\s+/);
    if (name) directives[name] = sources;
  }
  return directives;
}

function assertAllHeaders(headers, label) {
  for (const [name, value] of Object.entries(EXPECTED)) {
    assert.equal(headers[name], value, `${name} on ${label}`);
  }
}

test.describe('AC-1 to AC-4: the four security headers on 200, 404 and 500 responses', () => {
  const cases = [
    ['a 200 page', '/', 200],
    ['a 200 stylesheet', '/styles.css', 200],
    ['a 404', '/no-such-page.html', 404],
    ['a 404 traversal attempt', '/../package.json', 404],
    ['a 500', '/hobby.html', 500],
  ];

  for (const [label, urlPath, status] of cases) {
    test(`${label} (${urlPath}) carries every security header`, async () => {
      await withServer(async (port) => {
        const res = await get(port, urlPath);
        assert.equal(res.status, status);
        assertAllHeaders(res.headers, label);
      });
    });
  }

  test('the exported header set is exactly the expected one', () => {
    const exported = Object.fromEntries(Object.entries(SECURITY_HEADERS).map(([k, v]) => [k.toLowerCase(), v]));
    assert.deepEqual(exported, EXPECTED);
  });
});

test.describe('AC-1: the Content-Security-Policy allows no scripts, styles only from the site, and no framing', () => {
  const csp = cspDirectives(EXPECTED['content-security-policy']);

  test('default-src is none and no directive allows scripts', () => {
    assert.deepEqual(csp['default-src'], ["'none'"]);
    for (const name of ['script-src', 'script-src-elem', 'script-src-attr', 'worker-src']) {
      assert.equal(csp[name], undefined, `${name} must not be set`);
    }
  });

  test('style-src allows only the site itself (no inline styles, no other origin)', () => {
    assert.deepEqual(csp['style-src'], ["'self'"]);
  });

  test("frame-ancestors is 'none' and base-uri / form-action are locked down", () => {
    assert.deepEqual(csp['frame-ancestors'], ["'none'"]);
    assert.deepEqual(csp['base-uri'], ["'none'"]);
    assert.deepEqual(csp['form-action'], ["'none'"]);
  });

  test('no directive contains a wildcard or an unsafe keyword', () => {
    for (const [name, sources] of Object.entries(csp)) {
      for (const source of sources) {
        assert.ok(!/^\*$|unsafe-|^data:|^https?:/i.test(source), `${name} allows ${source}`);
      }
    }
  });
});

test.describe('Every response includes the parser-level 400 for a malformed request', () => {
  test('a malformed request line gets 400 Bad Request with every security header', async () => {
    await withServer(async (port) => {
      const res = parseRawResponse(await rawRequest(port, 'THIS IS NOT HTTP\r\n\r\n'));
      assert.equal(res.statusLine, 'HTTP/1.1 400 Bad Request');
      assertAllHeaders(res.headers, 'the 400');
      assert.equal(res.headers['content-type'], 'text/plain; charset=utf-8');
      assert.equal(res.headers['content-length'], String(Buffer.byteLength('Bad Request')));
      assert.equal(res.headers.connection, 'close');
      assert.equal(res.body, 'Bad Request');
    });
  });

  test('a malformed header gets the same 400 and echoes nothing from the request', async () => {
    await withServer(async (port) => {
      const text = await rawRequest(port, 'GET / HTTP/1.1\r\nHost: x\r\nBad Header Line\r\n\r\n');
      const res = parseRawResponse(text);
      assert.equal(res.statusLine, 'HTTP/1.1 400 Bad Request');
      assertAllHeaders(res.headers, 'the 400');
      assert.ok(!text.includes('Bad Header Line'));
    });
  });

  test('the server keeps serving after a malformed request', async () => {
    await withServer(async (port) => {
      await rawRequest(port, 'NOT HTTP\r\n\r\n');
      const res = await get(port, '/');
      assert.equal(res.status, 200);
      assertAllHeaders(res.headers, 'the 200 after a 400');
    });
  });

  test('a socket that can no longer be written to is destroyed without a reply', async () => {
    await withServer(async (port, server) => {
      for (const [label, err, writable] of [
        ['connection reset', Object.assign(new Error('reset'), { code: 'ECONNRESET' }), true],
        ['closed socket', Object.assign(new Error('parse'), { code: 'HPE_INVALID_METHOD' }), false],
      ]) {
        const calls = { destroy: 0, end: 0 };
        const socket = { writable, destroy: () => calls.destroy++, end: () => calls.end++ };
        server.emit('clientError', err, socket);
        assert.deepEqual(calls, { destroy: 1, end: 0 }, label);
      }
    });
  });
});
