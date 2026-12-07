'use strict';

// Unit tests for Story 3.1 (ADO 753): the Personal Information page, its
// heading and its "Back to Home" link.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { parse } = require('node-html-parser');

const { HOST, createServer } = require('../../../src/server.js');

const PAGE = 'personal-information.html';
const HEADING = 'Personal Information';
const SITE_DIR = path.resolve(__dirname, '..', '..', '..', 'src', 'site');
const HTML = fs.readFileSync(path.join(SITE_DIR, PAGE), 'utf8');
const CSS = fs.readFileSync(path.join(SITE_DIR, 'styles.css'), 'utf8');
const doc = parse(HTML, { comment: true });

function elementChildren(node) {
  return node.childNodes.filter((n) => n.nodeType === 1);
}

// The declarations of the one rule in styles.css with exactly this selector.
function cssRule(selector) {
  const body = CSS.replace(/\/\*[\s\S]*?\*\//g, '');
  const found = [...body.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter((m) => m[1].trim() === selector);
  assert.equal(found.length, 1, `exactly one rule for ${selector}`);
  const decls = {};
  for (const part of found[0][2].split(';')) {
    const colon = part.indexOf(':');
    if (colon !== -1) decls[part.slice(0, colon).trim()] = part.slice(colon + 1).trim();
  }
  return decls;
}

function backLink() {
  const links = doc.querySelectorAll('a');
  assert.equal(links.length, 1, 'exactly one link on the page');
  return links[0];
}

function get(port, urlPath) {
  return new Promise((resolve, reject) => {
    http
      .get({ host: HOST, port, path: urlPath }, (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => resolve({ status: res.statusCode, type: res.headers['content-type'], body: Buffer.concat(chunks).toString('utf8') }));
      })
      .on('error', reject);
  });
}

test.describe(`AC-1: ${PAGE} is an HTML5 page with lang="en", the title and one centred "${HEADING}" heading`, () => {
  test('starts with the HTML5 doctype', () => {
    assert.match(HTML, /^<!DOCTYPE html>\s*\n/i);
  });

  test('the html element has lang="en"', () => {
    assert.equal(doc.querySelector('html').getAttribute('lang'), 'en');
  });

  test('declares UTF-8 and a viewport', () => {
    assert.ok(doc.querySelector('head meta[charset="utf-8"]'));
    assert.ok(doc.querySelector('head meta[name="viewport"]'));
  });

  test(`the title is exactly "${HEADING}"`, () => {
    const titles = doc.querySelectorAll('title');
    assert.equal(titles.length, 1);
    assert.equal(titles[0].text, HEADING);
  });

  test(`there is exactly one h1, reading exactly "${HEADING}"`, () => {
    const headings = doc.querySelectorAll('h1');
    assert.equal(headings.length, 1);
    assert.equal(headings[0].text, HEADING);
    for (const wrong of ['Personal information', 'Personal Info', 'Welcome User']) {
      assert.notEqual(headings[0].text, wrong);
    }
  });

  test('no other heading level competes with the h1', () => {
    assert.equal(doc.querySelectorAll('h2, h3, h4, h5, h6').length, 0);
  });

  test('styles.css centres the h1 horizontally and the page adds no alignment of its own', () => {
    assert.equal(cssRule('h1')['text-align'], 'center');
    assert.equal(doc.querySelectorAll('[align], center').length, 0);
  });
});

test.describe('AC-2: a "Back to Home" link sits in the top-right corner and points to /', () => {
  test('the page has exactly one link, reading exactly "Back to Home"', () => {
    assert.equal(backLink().text, 'Back to Home');
  });

  test('the link points to the home page (/)', () => {
    assert.equal(backLink().getAttribute('href'), '/');
  });

  test('the link carries the shared back-home class', () => {
    assert.equal(backLink().getAttribute('class'), 'back-home');
  });

  test('styles.css places .back-home in the top-right corner', () => {
    const back = cssRule('.back-home');
    assert.equal(back.position, 'absolute');
    assert.ok(back.top, 'top set');
    assert.ok(back.right, 'right set');
    assert.equal(back.left, undefined);
    assert.equal(back.bottom, undefined);
  });
});

test.describe('AC-3: the link opens home in the same tab and is reachable with Tab, with a visible focus indicator', () => {
  test('the link has no target attribute and no base element sets one', () => {
    assert.equal(backLink().getAttribute('target'), undefined);
    assert.equal(doc.querySelectorAll('base').length, 0);
  });

  test('the link is a real a element with an href, first in the tab order', () => {
    const link = backLink();
    assert.equal(link.tagName, 'A');
    assert.ok(link.getAttribute('href'));
    assert.equal(elementChildren(doc.querySelector('body'))[0], link);
  });

  test('no tabindex changes the tab order', () => {
    assert.equal(doc.querySelectorAll('[tabindex]').length, 0);
  });

  test('styles.css keeps a visible outline on a focused link', () => {
    assert.match(cssRule('a:focus-visible').outline, /^\d+px solid #[0-9a-f]{6}$/i);
    assert.ok(!/outline:\s*(none|0)\b/i.test(CSS), 'no rule removes the outline');
  });
});

test.describe('AC-4: the page holds only the heading and the link, uses styles.css, with no inline styles or scripts', () => {
  test('the body holds only the link and main, and main holds only the h1', () => {
    const body = doc.querySelector('body');
    assert.deepEqual(
      elementChildren(body).map((n) => n.tagName),
      ['A', 'MAIN'],
    );
    const main = doc.querySelector('body > main');
    assert.deepEqual(
      elementChildren(main).map((n) => n.tagName),
      ['H1'],
    );
  });

  test('no visible text besides the link and the heading', () => {
    const text = doc.querySelector('body').text.replace(/\s+/g, ' ').trim();
    assert.equal(text, `Back to Home ${HEADING}`);
  });

  test('exactly one stylesheet link, pointing to styles.css', () => {
    const links = doc.querySelectorAll('link[rel="stylesheet"]');
    assert.equal(links.length, 1);
    assert.equal(links[0].getAttribute('href'), 'styles.css');
    assert.equal(doc.querySelectorAll('link').length, 1);
  });

  test('no style attribute, style block or script', () => {
    assert.equal(doc.querySelectorAll('[style]').length, 0);
    assert.equal(doc.querySelectorAll('style').length, 0);
    assert.equal(doc.querySelectorAll('script').length, 0);
  });

  test('no inline event handlers or javascript: URLs', () => {
    for (const el of doc.querySelectorAll('*')) {
      for (const name of Object.keys(el.attributes)) {
        assert.ok(!/^on/i.test(name), `inline handler ${name} on <${el.tagName}>`);
      }
    }
    assert.ok(!/javascript:/i.test(HTML));
  });
});

test.describe(`${PAGE} is served, and its link leads back to the home page`, () => {
  test(`GET /${PAGE} returns this page, and GET / returns the home page linking back here`, async () => {
    const server = createServer({ siteDir: SITE_DIR, logError: () => {} });
    await new Promise((resolve) => server.listen(0, HOST, resolve));
    try {
      const { port } = server.address();
      const page = await get(port, `/${PAGE}`);
      assert.equal(page.status, 200);
      assert.equal(page.type, 'text/html; charset=utf-8');
      assert.equal(page.body, HTML);
      const home = await get(port, backLink().getAttribute('href'));
      assert.equal(home.status, 200);
      const homeLinks = parse(home.body).querySelectorAll('ol a').map((a) => a.getAttribute('href'));
      assert.ok(homeLinks.includes(PAGE), 'the home page links to this page');
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });
});
