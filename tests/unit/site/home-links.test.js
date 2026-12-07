'use strict';

// Unit tests for Story 2.2 (ADO 752): the numbered list of links on the home
// page, the home -> info page half of the navigation contract.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const { parse } = require('node-html-parser');

const { HOST, createServer } = require('../../../src/server.js');

const SITE_DIR = path.resolve(__dirname, '..', '..', '..', 'src', 'site');
const HTML = fs.readFileSync(path.join(SITE_DIR, 'index.html'), 'utf8');
const CSS = fs.readFileSync(path.join(SITE_DIR, 'styles.css'), 'utf8');
const doc = parse(HTML, { comment: true });

const EXPECTED = [
  { text: 'Personal Information', href: 'personal-information.html' },
  { text: 'Contact Information', href: 'contact-information.html' },
  { text: 'Hobby', href: 'hobby.html' },
];

function elementChildren(node) {
  return node.childNodes.filter((n) => n.nodeType === 1);
}

function list() {
  const lists = doc.querySelectorAll('ol');
  assert.equal(lists.length, 1, 'exactly one ol');
  return lists[0];
}

function links() {
  return list().querySelectorAll('a');
}

function get(port, urlPath) {
  return new Promise((resolve, reject) => {
    http
      .get({ host: HOST, port, path: urlPath }, (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => resolve({ status: res.statusCode, body: Buffer.concat(chunks).toString('utf8') }));
      })
      .on('error', reject);
  });
}

async function withServer(siteDir, fn) {
  const server = createServer({ siteDir, logError: () => {} });
  await new Promise((resolve) => server.listen(0, HOST, resolve));
  try {
    await fn(server.address().port);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test.describe('AC-1: below the heading, a numbered list holds exactly three links in order', () => {
  test('the page has one list, and it is an ordered (numbered) list', () => {
    assert.equal(doc.querySelectorAll('ul').length, 0, 'no bulleted list');
    assert.equal(list().tagName, 'OL');
  });

  test('the numbering is the default 1, 2, 3 (no type, start or reversed)', () => {
    const ol = list();
    for (const attr of ['type', 'start', 'reversed']) {
      assert.equal(ol.getAttribute(attr), undefined, `no ${attr} attribute`);
    }
  });

  test('the list comes directly after the h1, inside main', () => {
    const main = doc.querySelector('body > main');
    assert.ok(main);
    const kids = elementChildren(main);
    assert.equal(kids[0].tagName, 'H1');
    assert.equal(kids[1], list());
  });

  test('the list holds exactly three items, each with exactly one link', () => {
    const items = elementChildren(list());
    assert.equal(items.length, 3);
    for (const item of items) {
      assert.equal(item.tagName, 'LI');
      assert.equal(item.querySelectorAll('a').length, 1);
    }
  });

  test('the link texts are exactly "Personal Information", "Contact Information", "Hobby", in that order', () => {
    assert.deepEqual(
      links().map((a) => a.text),
      EXPECTED.map((e) => e.text),
    );
  });

  test('the list holds the only links on the page', () => {
    assert.equal(doc.querySelectorAll('a').length, 3);
  });
});

test.describe('AC-2: the links point to the three information pages', () => {
  test('the hrefs are personal-information.html, contact-information.html and hobby.html, in order', () => {
    assert.deepEqual(
      links().map((a) => a.getAttribute('href')),
      EXPECTED.map((e) => e.href),
    );
  });

  test('every href is a relative page link (no scheme, host or leading slash)', () => {
    for (const a of links()) {
      const href = a.getAttribute('href');
      assert.match(href, /^[a-z-]+\.html$/, `relative page link: ${href}`);
    }
  });

  test('each link target is served by the server when its page exists', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'home-links-'));
    try {
      for (const { href } of EXPECTED) {
        fs.writeFileSync(path.join(dir, href), `<p>${href}</p>`);
      }
      fs.writeFileSync(path.join(dir, 'other.html'), '<p>other</p>');
      await withServer(dir, async (port) => {
        for (const { href } of EXPECTED) {
          const res = await get(port, `/${href}`);
          assert.equal(res.status, 200, `/${href}`);
          assert.equal(res.body, `<p>${href}</p>`);
        }
        // A page that is not on the allow-list is refused even though the file exists.
        assert.equal((await get(port, '/other.html')).status, 404);
      });
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});

test.describe('AC-3: every link opens in the same tab', () => {
  test('no link has a target attribute', () => {
    for (const a of links()) {
      assert.equal(a.getAttribute('target'), undefined, `target on ${a.text}`);
    }
  });

  test('no base element sets a default target', () => {
    assert.equal(doc.querySelectorAll('base').length, 0);
  });

  test('no script or inline handler can open a window', () => {
    assert.equal(doc.querySelectorAll('script').length, 0);
    for (const el of doc.querySelectorAll('*')) {
      for (const name of Object.keys(el.attributes)) {
        assert.ok(!/^on/i.test(name), `inline handler ${name} on <${el.tagName}>`);
      }
    }
    assert.ok(!/javascript:/i.test(HTML));
  });
});

test.describe('AC-4: each link is reachable with Tab and shows a visible focus indicator', () => {
  test('the links are real a elements with an href, so they are in the tab order', () => {
    for (const a of links()) {
      assert.equal(a.tagName, 'A');
      assert.ok(a.getAttribute('href'));
    }
  });

  test('no tabindex removes a link or its ancestors from the tab order', () => {
    assert.equal(doc.querySelectorAll('[tabindex]').length, 0);
  });

  test('styles.css keeps a visible outline on a focused link', () => {
    const body = CSS.replace(/\/\*[\s\S]*?\*\//g, '');
    const m = /a:focus-visible\s*\{([^}]*)\}/.exec(body);
    assert.ok(m, 'an a:focus-visible rule');
    assert.match(m[1], /outline:\s*\d+px solid #[0-9a-f]{6}/i);
    assert.ok(!/outline:\s*(none|0)\b/i.test(body), 'no rule removes the outline');
  });

  test('the page adds no inline style that could hide the focus indicator', () => {
    assert.equal(doc.querySelectorAll('[style], style').length, 0);
  });
});

test.describe('The home page with its link list is served at /', () => {
  test('GET / returns the page holding the three links', async () => {
    await withServer(SITE_DIR, async (port) => {
      const res = await get(port, '/');
      assert.equal(res.status, 200);
      assert.equal(res.body, HTML);
      const served = parse(res.body).querySelectorAll('ol a').map((a) => a.getAttribute('href'));
      assert.deepEqual(served, EXPECTED.map((e) => e.href));
    });
  });
});
