'use strict';

// Unit tests for Story 2.1 (ADO 751): the "Welcome User" home page heading and
// the shared stylesheet.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { parse } = require('node-html-parser');

const { HOST, createServer } = require('../../../src/server.js');

const SITE_DIR = path.resolve(__dirname, '..', '..', '..', 'src', 'site');
const HTML = fs.readFileSync(path.join(SITE_DIR, 'index.html'), 'utf8');
const CSS = fs.readFileSync(path.join(SITE_DIR, 'styles.css'), 'utf8');
const doc = parse(HTML, { comment: true });

// Parses the stylesheet into [{ selector, decls: { property: value } }].
function parseCss(text) {
  const rules = [];
  const body = text.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const match of body.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const decls = {};
    for (const part of match[2].split(';')) {
      const colon = part.indexOf(':');
      if (colon === -1) continue;
      decls[part.slice(0, colon).trim()] = part.slice(colon + 1).trim();
    }
    rules.push({ selector: match[1].trim(), decls });
  }
  return rules;
}

const RULES = parseCss(CSS);

function rule(selector) {
  const found = RULES.filter((r) => r.selector === selector);
  assert.equal(found.length, 1, `exactly one rule for ${selector}`);
  return found[0].decls;
}

// WCAG 2.1 relative luminance and contrast ratio for #rrggbb colours.
function luminance(hex) {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  assert.ok(m, `colour ${hex} is #rrggbb`);
  const [r, g, b] = m.slice(1).map((h) => {
    const c = parseInt(h, 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function colourOf(value) {
  const m = /#[0-9a-f]{6}\b/i.exec(value);
  assert.ok(m, `a #rrggbb colour in "${value}"`);
  return m[0].toLowerCase();
}

test.describe('AC-1: index.html is an HTML5 page with lang="en", the title and one "Welcome User" heading', () => {
  test('starts with the HTML5 doctype', () => {
    assert.match(HTML, /^<!DOCTYPE html>\s*\n/i);
  });

  test('the html element has lang="en"', () => {
    const html = doc.querySelector('html');
    assert.ok(html);
    assert.equal(html.getAttribute('lang'), 'en');
  });

  test('declares UTF-8 and a viewport', () => {
    assert.ok(doc.querySelector('head meta[charset="utf-8"]'));
    assert.ok(doc.querySelector('head meta[name="viewport"]'));
  });

  test('the title is exactly "Welcome User"', () => {
    const titles = doc.querySelectorAll('title');
    assert.equal(titles.length, 1);
    assert.equal(titles[0].text, 'Welcome User');
  });

  test('there is exactly one h1, reading exactly "Welcome User"', () => {
    const headings = doc.querySelectorAll('h1');
    assert.equal(headings.length, 1);
    assert.equal(headings[0].text, 'Welcome User');
    for (const wrong of ['Welcome user', 'Welcome, User', 'Welcome Back']) {
      assert.notEqual(headings[0].text, wrong);
    }
  });

  test('no other heading level competes with the h1', () => {
    assert.equal(doc.querySelectorAll('h2, h3, h4, h5, h6').length, 0);
  });
});

test.describe('AC-2: the heading is centred at the top of the page', () => {
  test('the h1 is the first content element of the body', () => {
    const main = doc.querySelector('body > main');
    assert.ok(main, 'body has a main element');
    assert.equal(doc.querySelector('body').childNodes.filter((n) => n.nodeType === 1)[0], main);
    assert.equal(main.childNodes.filter((n) => n.nodeType === 1)[0].tagName, 'H1');
  });

  test('styles.css centres the h1 horizontally', () => {
    assert.equal(rule('h1')['text-align'], 'center');
  });

  test('the page carries no alignment of its own (centring comes only from styles.css)', () => {
    assert.equal(doc.querySelectorAll('[align], center').length, 0);
  });
});

test.describe('AC-3: the page uses only the shared stylesheet, with no inline styles or scripts', () => {
  test('exactly one stylesheet link, pointing to styles.css', () => {
    const links = doc.querySelectorAll('link[rel="stylesheet"]');
    assert.equal(links.length, 1);
    assert.equal(links[0].getAttribute('href'), 'styles.css');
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

  test('styles.css styles the numbered list', () => {
    const ol = rule('ol');
    assert.equal(ol.margin, '0 auto');
    assert.ok(rule('li').margin);
  });

  test('styles.css places the "Back to Home" link in the top-right corner', () => {
    const back = rule('.back-home');
    assert.equal(back.position, 'absolute');
    assert.ok(back.top);
    assert.ok(back.right);
    assert.equal(back.left, undefined);
  });

  test('styles.css gives links a visible keyboard focus indicator', () => {
    const focus = rule('a:focus-visible');
    assert.match(focus.outline, /^\d+px solid #[0-9a-f]{6}$/i);
    assert.ok(parseInt(focus.outline, 10) >= 2, 'outline at least 2px');
  });

  test('every rule in styles.css is one of the site styles checked here', () => {
    const known = [':root', 'body', 'h1', 'ol', 'li', 'a', 'a:visited', 'a:focus-visible', '.back-home'];
    assert.deepEqual(
      RULES.map((r) => r.selector),
      known,
    );
  });
});

test.describe('AC-4: text and link colours meet WCAG 2.1 AA contrast (at least 4.5:1)', () => {
  const background = () => colourOf(rule('body')['background-color']);

  test('the page keeps light colours under a dark preference', () => {
    assert.equal(rule(':root')['color-scheme'], 'light');
    assert.equal(background(), '#ffffff');
  });

  const pairs = [
    ['body text', 'body', 'color'],
    ['link', 'a', 'color'],
    ['visited link', 'a:visited', 'color'],
    ['focus outline', 'a:focus-visible', 'outline'],
  ];
  for (const [label, selector, property] of pairs) {
    test(`${label} colour has at least 4.5:1 contrast against the background`, () => {
      const ratio = contrast(colourOf(rule(selector)[property]), background());
      assert.ok(ratio >= 4.5, `${label} contrast ${ratio.toFixed(2)}:1`);
    });
  }

  test('the contrast calculation matches known WCAG values', () => {
    assert.equal(contrast('#000000', '#ffffff').toFixed(1), '21.0');
    assert.equal(contrast('#ffffff', '#ffffff').toFixed(1), '1.0');
    assert.ok(contrast('#777777', '#ffffff') < 4.5);
  });
});

test.describe('The home page and stylesheet are served from src/site', () => {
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

  test('GET / returns index.html and GET /styles.css returns the stylesheet', async () => {
    const server = createServer({ siteDir: SITE_DIR });
    await new Promise((resolve) => server.listen(0, HOST, resolve));
    try {
      const { port } = server.address();
      const home = await get(port, '/');
      assert.equal(home.status, 200);
      assert.equal(home.type, 'text/html; charset=utf-8');
      assert.equal(home.body, HTML);
      const css = await get(port, '/styles.css');
      assert.equal(css.status, 200);
      assert.equal(css.type, 'text/css; charset=utf-8');
      assert.equal(css.body, CSS);
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });
});
