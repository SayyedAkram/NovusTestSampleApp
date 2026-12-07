'use strict';

// Unit tests for Story 1.2 (ADO 749): refuse unknown and unsafe paths.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');

const { HOST, ROUTES, createServer } = require('../../src/server.js');

const SENTINEL = 'SENTINEL-OUTSIDE-SITE-FOLDER';

const PAGES = {
  'index.html': '<!DOCTYPE html><title>Home</title>',
  'personal-information.html': '<!DOCTYPE html><title>Personal</title>',
  'contact-information.html': '<!DOCTYPE html><title>Contact</title>',
  'hobby.html': '<!DOCTYPE html><title>Hobby</title>',
  'styles.css': 'h1 { text-align: center; }',
};

// Builds <tmp>/root/site with the site files, plus files outside the site
// folder that a traversal would reach: root/package.json and root/src/server.js.
function makeWorkspace() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'welcome-refusals-'));
  const siteDir = path.join(root, 'site');
  fs.mkdirSync(siteDir);
  for (const [name, content] of Object.entries(PAGES)) {
    fs.writeFileSync(path.join(siteDir, name), content);
  }
  fs.writeFileSync(path.join(root, 'package.json'), `{"name":"${SENTINEL}","scripts":{}}`);
  fs.mkdirSync(path.join(root, 'src'));
  fs.writeFileSync(path.join(root, 'src', 'server.js'), `// ${SENTINEL}`);
  return { root, siteDir };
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

// Sends the path exactly as given (no normalisation by the client).
function request(port, urlPath) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: HOST, port, path: urlPath, method: 'GET' }, (res) => {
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

// Starts a server on the workspace's site folder and records every path the
// server passes to fs.readFile while fn runs.
async function withServer(t, fn, { siteDir, logError = () => {} } = {}) {
  const workspace = makeWorkspace();
  const dir = siteDir || workspace.siteDir;
  const reads = [];
  const realReadFile = fs.readFile;
  t.mock.method(fs, 'readFile', (file, ...rest) => {
    reads.push(path.resolve(String(file)));
    return realReadFile.call(fs, file, ...rest);
  });
  const server = createServer({ siteDir: dir, logError });
  const port = await listen(server);
  try {
    await fn({ port, reads, siteDir: dir, root: workspace.root });
  } finally {
    await close(server);
  }
}

function assertNotFound(res, urlPath) {
  assert.equal(res.status, 404, `status for ${urlPath}`);
  assert.equal(res.headers['content-type'], 'text/plain; charset=utf-8', `type for ${urlPath}`);
  assert.equal(res.body, 'Not Found', `body for ${urlPath}`);
  assert.ok(!res.body.includes(SENTINEL), `no outside content for ${urlPath}`);
}

function assertReadsInside(reads, siteDir) {
  const prefix = path.resolve(siteDir) + path.sep;
  for (const file of reads) {
    assert.ok(file.startsWith(prefix), `read outside the site folder: ${file}`);
  }
}

test.describe('AC-1: a path that is not a site file returns 404 with a short plain-text message', () => {
  const unknown = ['/about.html', '/index.htm', '/INDEX.HTML', '/Index.html', '/styles.css.map', '/favicon.ico'];

  for (const urlPath of unknown) {
    test(`GET ${urlPath} returns 404 Not Found without reading any file`, async (t) => {
      await withServer(t, async ({ port, reads }) => {
        assertNotFound(await request(port, urlPath), urlPath);
        assert.deepEqual(reads, []);
      });
    });
  }

  test('site pages still load after refusals', async (t) => {
    await withServer(t, async ({ port }) => {
      for (const urlPath of unknown) {
        await request(port, urlPath);
      }
      const home = await request(port, '/');
      assert.equal(home.status, 200);
      assert.equal(home.body, PAGES['index.html']);
      const hobby = await request(port, '/hobby.html');
      assert.equal(hobby.status, 200);
      assert.equal(hobby.body, PAGES['hobby.html']);
    });
  });
});

test.describe('AC-2: path-traversal requests return 404 and read nothing outside the site folder', () => {
  const traversal = [
    '/../package.json',
    '/%2e%2e/package.json',
    '/..%2fpackage.json',
    '/..%5cpackage.json',
    '/%2e%2e%2f%2e%2e%2fpackage.json',
    '/....//package.json',
    '/%252e%252e/package.json',
    '/..%00/package.json',
    '/src/server.js',
    '/../src/server.js',
    '/index.html/../../package.json',
    '/./index.html/../package.json',
    '/C:/Windows/win.ini',
    '/%2fetc%2fpasswd',
    '//etc/passwd',
    '/%2e%2e%5c%2e%2e%5cpackage.json',
  ];

  for (const urlPath of traversal) {
    test(`GET ${urlPath} returns 404 and touches no file`, async (t) => {
      await withServer(t, async ({ port, reads }) => {
        assertNotFound(await request(port, urlPath), urlPath);
        assert.deepEqual(reads, []);
      });
    });
  }

  test('every file the server reads is inside the site folder', async (t) => {
    await withServer(t, async ({ port, reads, siteDir }) => {
      for (const urlPath of [...traversal, ...Object.keys(ROUTES)]) {
        await request(port, urlPath);
      }
      assert.equal(reads.length, Object.keys(ROUTES).length);
      assertReadsInside(reads, siteDir);
    });
  });

  test('the server keeps answering after every traversal attempt', async (t) => {
    await withServer(t, async ({ port }) => {
      for (const urlPath of traversal) {
        await request(port, urlPath);
      }
      const res = await request(port, '/');
      assert.equal(res.status, 200);
    });
  });
});

test.describe('AC-3: folder paths other than / return 404 and never list contents', () => {
  const folders = ['/site/', '/src/', '/tests/', '/node_modules/', '//', '/index.html/', '/site', '/.'];

  for (const urlPath of folders) {
    test(`GET ${urlPath} returns 404 with no listing`, async (t) => {
      await withServer(t, async ({ port, reads }) => {
        const res = await request(port, urlPath);
        assertNotFound(res, urlPath);
        for (const name of Object.keys(PAGES)) {
          assert.ok(!res.body.includes(name), `listing of ${name} for ${urlPath}`);
        }
        assert.deepEqual(reads, []);
      });
    });
  }

  test('/ is the only folder-style path served, and it returns the home page', async (t) => {
    await withServer(t, async ({ port }) => {
      const res = await request(port, '/');
      assert.equal(res.status, 200);
      assert.equal(res.headers['content-type'], 'text/html; charset=utf-8');
      assert.equal(res.body, PAGES['index.html']);
    });
  });
});

test.describe('AC-4: an unexpected read failure returns 500 with a generic message', () => {
  // A folder where an allow-listed page should be makes the read fail with
  // EISDIR, which is neither "not found" nor a refusal.
  function siteWithBrokenPage() {
    const { siteDir } = makeWorkspace();
    fs.rmSync(path.join(siteDir, 'hobby.html'));
    fs.mkdirSync(path.join(siteDir, 'hobby.html'));
    return siteDir;
  }

  test('the response is a plain 500 with no stack trace, error code or path', async (t) => {
    const siteDir = siteWithBrokenPage();
    const logged = [];
    await withServer(
      t,
      async ({ port }) => {
        const res = await request(port, '/hobby.html');
        assert.equal(res.status, 500);
        assert.equal(res.headers['content-type'], 'text/plain; charset=utf-8');
        assert.equal(res.body, 'Internal Server Error');
        for (const leak of [siteDir, 'hobby.html', 'EISDIR', 'Error:', ' at ', '\\', '/']) {
          assert.ok(!res.body.includes(leak), `body leaks ${JSON.stringify(leak)}`);
        }
      },
      { siteDir, logError: (line) => logged.push(line) },
    );
    assert.equal(logged.length, 1);
    assert.match(logged[0], /^Failed to read site file hobby\.html: E[A-Z]+$/);
    assert.ok(!logged[0].includes(siteDir), 'log line carries no folder path');
  });

  test('the server keeps serving other pages after a read failure', async (t) => {
    const siteDir = siteWithBrokenPage();
    await withServer(
      t,
      async ({ port }) => {
        assert.equal((await request(port, '/hobby.html')).status, 500);
        const res = await request(port, '/contact-information.html');
        assert.equal(res.status, 200);
        assert.equal(res.body, PAGES['contact-information.html']);
      },
      { siteDir },
    );
  });

  test('a missing allow-listed page is a 404, not a 500', async (t) => {
    const { siteDir } = makeWorkspace();
    fs.rmSync(path.join(siteDir, 'personal-information.html'));
    const logged = [];
    await withServer(
      t,
      async ({ port }) => {
        assertNotFound(await request(port, '/personal-information.html'), '/personal-information.html');
      },
      { siteDir, logError: (line) => logged.push(line) },
    );
    assert.deepEqual(logged, []);
  });
});
