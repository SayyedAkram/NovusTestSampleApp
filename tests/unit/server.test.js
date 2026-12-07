'use strict';

// Unit tests for Story 1.1 (ADO 748): serve the site on localhost.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const net = require('node:net');
const { spawn } = require('node:child_process');

const serverModule = require('../../src/server.js');

const { HOST, DEFAULT_PORT, DEFAULT_SITE_DIR, ROUTES, SECURITY_HEADERS, createServer, resolvePort, start } =
  serverModule;

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const SERVER_FILE = path.join(REPO_ROOT, 'src', 'server.js');

const PAGES = {
  'index.html': '<!DOCTYPE html><title>Home</title>',
  'personal-information.html': '<!DOCTYPE html><title>Personal</title>',
  'contact-information.html': '<!DOCTYPE html><title>Contact</title>',
  'hobby.html': '<!DOCTYPE html><title>Hobby</title>',
  'styles.css': 'h1 { text-align: center; }',
};

function makeSiteDir(files = PAGES) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'welcome-site-'));
  for (const [name, content] of Object.entries(files)) {
    fs.writeFileSync(path.join(dir, name), content);
  }
  return dir;
}

function listen(server) {
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, HOST, () => resolve(server.address().port));
  });
}

function close(server) {
  return new Promise((resolve) => server.close(() => resolve()));
}

function request(port, urlPath, method = 'GET') {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: HOST, port, path: urlPath, method }, (res) => {
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () =>
        resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks).toString('utf8') }),
      );
    });
    req.on('error', reject);
    req.end();
  });
}

async function withServer(options, fn) {
  const server = createServer(options);
  const port = await listen(server);
  try {
    await fn(port);
  } finally {
    await close(server);
  }
}

function assertSecurityHeaders(headers) {
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    assert.equal(headers[name.toLowerCase()], value, `header ${name}`);
  }
}

// Runs `node src/server.js` and resolves with the first stdout line, or the
// exit code and stderr if the process ends first.
function runServerProcess(env) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [SERVER_FILE], {
      cwd: REPO_ROOT,
      env: { ...process.env, ...env },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error(`server process did not respond; stderr: ${stderr}`));
    }, 10000);
    child.stdout.on('data', (chunk) => {
      stdout += chunk;
      if (stdout.includes('\n')) {
        clearTimeout(timer);
        resolve({ child, line: stdout.split('\n')[0].trim() });
      }
    });
    child.stderr.on('data', (chunk) => {
      stderr += chunk;
    });
    child.on('exit', (code) => {
      clearTimeout(timer);
      resolve({ child: null, code, stderr: stderr.trim(), line: stdout.trim() });
    });
  });
}

function stopProcess(child) {
  return new Promise((resolve) => {
    if (!child || child.exitCode !== null) {
      resolve();
      return;
    }
    child.once('exit', () => resolve());
    child.kill();
  });
}

function freePort() {
  return new Promise((resolve, reject) => {
    const probe = net.createServer();
    probe.once('error', reject);
    probe.listen(0, HOST, () => {
      const { port } = probe.address();
      probe.close(() => resolve(port));
    });
  });
}

test.describe('AC-1: npm start serves on 127.0.0.1:3000 and prints the address', () => {
  test('defaults: host 127.0.0.1, port 3000, site folder src/site', () => {
    assert.equal(HOST, '127.0.0.1');
    assert.equal(DEFAULT_PORT, 3000);
    assert.equal(DEFAULT_SITE_DIR, path.join(REPO_ROOT, 'src', 'site'));
  });

  test('package.json start script runs src/server.js', () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'package.json'), 'utf8'));
    assert.equal(pkg.scripts.start, 'node src/server.js');
  });

  test('running the server prints the address it serves on and answers there', async () => {
    const port = await freePort();
    const result = await runServerProcess({ PORT: String(port) });
    try {
      assert.equal(result.line, `Serving on http://127.0.0.1:${port}/`);
      const res = await request(port, '/does-not-exist');
      assert.equal(res.status, 404);
    } finally {
      await stopProcess(result.child);
    }
  });

  test('start() binds to 127.0.0.1 only and logs the address', async () => {
    const lines = [];
    const server = start({ port: 0, siteDir: makeSiteDir(), log: (line) => lines.push(line) });
    await new Promise((resolve) => server.once('listening', resolve));
    await new Promise((resolve) => setImmediate(resolve));
    try {
      const address = server.address();
      assert.equal(address.address, '127.0.0.1');
      assert.deepEqual(lines, [`Serving on http://127.0.0.1:${address.port}/`]);
    } finally {
      await close(server);
    }
  });

  test('start() reports a port already in use on stderr and sets exit code 1', async () => {
    const blocker = net.createServer();
    const port = await listen(blocker);
    const errors = [];
    const previousExitCode = process.exitCode;
    try {
      const server = start({ port, siteDir: makeSiteDir(), log: () => {}, logError: (m) => errors.push(m) });
      await new Promise((resolve) => server.once('error', resolve));
      await new Promise((resolve) => setImmediate(resolve));
      assert.equal(process.exitCode, 1);
      assert.equal(errors.length, 1);
      assert.match(errors[0], new RegExp(`^Server could not start on 127\\.0\\.0\\.1:${port}: EADDRINUSE$`));
    } finally {
      process.exitCode = previousExitCode;
      await close(blocker);
    }
  });
});

test.describe('AC-2: the PORT environment variable sets the port', () => {
  test('resolvePort uses 3000 when PORT is unset or empty', () => {
    assert.equal(resolvePort(undefined), 3000);
    assert.equal(resolvePort(''), 3000);
  });

  test('resolvePort accepts whole numbers from 0 to 65535', () => {
    assert.equal(resolvePort('4321'), 4321);
    assert.equal(resolvePort('0'), 0);
    assert.equal(resolvePort('65535'), 65535);
    assert.equal(resolvePort(' 8080 '), 8080);
  });

  test('resolvePort rejects values that are not a valid port', () => {
    for (const bad of ['abc', '-1', '3.5', '65536', '70000', '1e3', ' ']) {
      assert.throws(() => resolvePort(bad), /^Error: Invalid PORT/, `value ${JSON.stringify(bad)}`);
    }
  });

  test('start() reads PORT from the environment when no port is passed', async () => {
    const port = await freePort();
    const previous = process.env.PORT;
    process.env.PORT = String(port);
    const lines = [];
    try {
      const server = start({ siteDir: makeSiteDir(), log: (line) => lines.push(line) });
      await new Promise((resolve) => server.once('listening', resolve));
      await new Promise((resolve) => setImmediate(resolve));
      assert.equal(server.address().port, port);
      assert.deepEqual(lines, [`Serving on http://127.0.0.1:${port}/`]);
      await close(server);
    } finally {
      if (previous === undefined) {
        delete process.env.PORT;
      } else {
        process.env.PORT = previous;
      }
    }
  });

  test('an invalid PORT stops the process with exit code 1 and a message', async () => {
    const result = await runServerProcess({ PORT: 'not-a-port' });
    assert.equal(result.code, 1);
    assert.match(result.stderr, /^Invalid PORT "not-a-port"/);
    assert.equal(result.line, '');
  });
});

test.describe('AC-3: / returns the home page', () => {
  test('GET / returns index.html with status 200 and text/html; charset=utf-8', async () => {
    await withServer({ siteDir: makeSiteDir() }, async (port) => {
      const res = await request(port, '/');
      assert.equal(res.status, 200);
      assert.equal(res.headers['content-type'], 'text/html; charset=utf-8');
      assert.equal(res.body, PAGES['index.html']);
      assert.equal(res.headers['content-length'], String(Buffer.byteLength(PAGES['index.html'])));
    });
  });

  test('GET /index.html and / with a query string return the home page', async () => {
    await withServer({ siteDir: makeSiteDir() }, async (port) => {
      for (const urlPath of ['/index.html', '/?ref=test', '/index.html?x=1&y=2']) {
        const res = await request(port, urlPath);
        assert.equal(res.status, 200, urlPath);
        assert.equal(res.body, PAGES['index.html'], urlPath);
      }
    });
  });
});

test.describe('AC-4: pages and the stylesheet are served by path with matching content type', () => {
  const cases = [
    ['/personal-information.html', 'personal-information.html', 'text/html; charset=utf-8'],
    ['/contact-information.html', 'contact-information.html', 'text/html; charset=utf-8'],
    ['/hobby.html', 'hobby.html', 'text/html; charset=utf-8'],
    ['/styles.css', 'styles.css', 'text/css; charset=utf-8'],
  ];

  for (const [urlPath, file, type] of cases) {
    test(`GET ${urlPath} returns ${file} as ${type}`, async () => {
      await withServer({ siteDir: makeSiteDir() }, async (port) => {
        const res = await request(port, urlPath);
        assert.equal(res.status, 200);
        assert.equal(res.headers['content-type'], type);
        assert.equal(res.body, PAGES[file]);
      });
    });
  }

  test('the allow-list holds exactly the site files', () => {
    assert.deepEqual(Object.keys(ROUTES).sort(), [
      '/',
      '/contact-information.html',
      '/hobby.html',
      '/index.html',
      '/personal-information.html',
      '/styles.css',
    ]);
  });

  test('HEAD returns the headers without a body', async () => {
    await withServer({ siteDir: makeSiteDir() }, async (port) => {
      const res = await request(port, '/styles.css', 'HEAD');
      assert.equal(res.status, 200);
      assert.equal(res.headers['content-type'], 'text/css; charset=utf-8');
      assert.equal(res.body, '');
    });
  });
});

test.describe('Responses outside the allow-list and failures (architecture Section 5)', () => {
  test('a path that is not a site file returns 404 Not Found as plain text', async () => {
    await withServer({ siteDir: makeSiteDir() }, async (port) => {
      for (const urlPath of ['/missing.html', '/server.js', '/__proto__', '/constructor', '/site/', '/Index.html']) {
        const res = await request(port, urlPath);
        assert.equal(res.status, 404, urlPath);
        assert.equal(res.headers['content-type'], 'text/plain; charset=utf-8', urlPath);
        assert.equal(res.body, 'Not Found', urlPath);
      }
    });
  });

  test('an allow-listed file missing from the site folder returns 404', async () => {
    await withServer({ siteDir: makeSiteDir({}) }, async (port) => {
      const res = await request(port, '/hobby.html');
      assert.equal(res.status, 404);
      assert.equal(res.body, 'Not Found');
    });
  });

  test('a read failure other than not-found returns a generic 500 and logs only the code', async () => {
    const siteDir = makeSiteDir({});
    fs.mkdirSync(path.join(siteDir, 'index.html'));
    const errors = [];
    await withServer({ siteDir, logError: (m) => errors.push(m) }, async (port) => {
      const res = await request(port, '/');
      assert.equal(res.status, 500);
      assert.equal(res.headers['content-type'], 'text/plain; charset=utf-8');
      assert.equal(res.body, 'Internal Server Error');
      assertSecurityHeaders(res.headers);
    });
    assert.equal(errors.length, 1);
    assert.match(errors[0], /^Failed to read site file index\.html: E[A-Z]+$/);
    assert.ok(!errors[0].includes(siteDir), 'log line must not contain the folder path');
  });

  test('a failure while handling the request returns a generic 500', async () => {
    const errors = [];
    await withServer({ siteDir: 42, logError: (m) => errors.push(m) }, async (port) => {
      const res = await request(port, '/hobby.html');
      assert.equal(res.status, 500);
      assert.equal(res.body, 'Internal Server Error');
    });
    assert.equal(errors.length, 1);
    assert.match(errors[0], /^Request handling failed: /);
  });

  test('security headers are on 200 and 404 responses', async () => {
    await withServer({ siteDir: makeSiteDir() }, async (port) => {
      assertSecurityHeaders((await request(port, '/')).headers);
      assertSecurityHeaders((await request(port, '/nope')).headers);
    });
  });
});

test.describe('AC-5: built-in modules only and the node test runner', () => {
  test('src/server.js requires only node: built-in modules', () => {
    const source = fs.readFileSync(SERVER_FILE, 'utf8');
    const required = [...source.matchAll(/require\(\s*['"]([^'"]+)['"]\s*\)/g)].map((m) => m[1]);
    assert.ok(required.length > 0);
    for (const name of required) {
      assert.match(name, /^node:/, `require("${name}")`);
    }
  });

  test('package.json has no runtime dependencies and runs tests with node --test', () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'package.json'), 'utf8'));
    assert.equal(pkg.dependencies, undefined);
    assert.match(pkg.scripts.test, /^node --test /);
    assert.deepEqual(pkg.devDependencies, { 'node-html-parser': '9.0.10' });
  });
});
