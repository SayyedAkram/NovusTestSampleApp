'use strict';
// Acceptance fixture app for /novus-automate (design file 20). No dependencies.
//   node framework-tests/fixtures/novus-acceptance/app/server.js [port]
// Pages: /signin, /items (form), /upload. API: GET/POST /api/items with "Authorization: Bearer <token>".
// The token is FIXTURE_TOKEN (default "fixture-token"); set AUT_ADMIN_TOKEN to the same value.

const http = require('http');

const PORT = Number(process.argv[2] || process.env.PORT || 3000);
const TOKEN = process.env.FIXTURE_TOKEN || 'fixture-token';
const items = [];

function page(title, body) {
  return `<!doctype html><html><head><meta charset="utf-8"><title>${title}</title></head>`
    + `<body><h1>${title}</h1>${body}</body></html>`;
}

function readBody(req) {
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (c) => { data += c; });
    req.on('end', () => resolve(data));
  });
}

function send(res, code, type, body, headers = {}) {
  res.writeHead(code, { 'Content-Type': type, ...headers });
  res.end(body);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://fixture');

  if (url.pathname === '/' ) { send(res, 302, 'text/plain', '', { Location: '/signin' }); return; }

  if (url.pathname === '/signin' && req.method === 'GET') {
    send(res, 200, 'text/html', page('Sign in',
      '<form method="post" action="/signin">'
      + '<input data-testid="username" name="username">'
      + '<input data-testid="password" name="password" type="password">'
      + '<button data-testid="sign-in" type="submit">Sign in</button></form>'));
    return;
  }
  if (url.pathname === '/signin' && req.method === 'POST') {
    await readBody(req);
    send(res, 302, 'text/plain', '', { Location: '/items', 'Set-Cookie': 'session=fixture; Path=/' });
    return;
  }

  if (url.pathname === '/items' && req.method === 'GET') {
    const saved = url.searchParams.get('saved');
    send(res, 200, 'text/html', page('Items',
      '<form method="post" action="/items">'
      + '<label for="item-name">Item name</label>'
      + '<input id="item-name" data-testid="item-name" name="name">'
      + '<button id="save" type="submit">Save</button></form>'
      + (saved ? '<p data-testid="confirmation">Item saved</p>' : '')
      + `<ul data-testid="item-list">${items.map((i) => `<li>${i.name}</li>`).join('')}</ul>`));
    return;
  }
  if (url.pathname === '/items' && req.method === 'POST') {
    const name = new URLSearchParams(await readBody(req)).get('name') || '';
    items.push({ name });
    send(res, 302, 'text/plain', '', { Location: '/items?saved=1' });
    return;
  }

  if (url.pathname === '/upload' && req.method === 'GET') {
    send(res, 200, 'text/html', page('Upload',
      '<form method="post" action="/upload" enctype="multipart/form-data">'
      + '<input data-testid="file" type="file" name="file">'
      + '<button data-testid="upload" type="submit">Upload</button></form>'));
    return;
  }

  if (url.pathname === '/api/items') {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) {
      send(res, 401, 'application/json', JSON.stringify({ error: 'unauthorized' }));
      return;
    }
    if (req.method === 'GET') {
      send(res, 200, 'application/json', JSON.stringify({ items }));
      return;
    }
    if (req.method === 'POST') {
      let body = {};
      try { body = JSON.parse(await readBody(req) || '{}'); } catch (e) { body = {}; }
      if (!body.name) { send(res, 400, 'application/json', JSON.stringify({ error: 'name is required' })); return; }
      items.push({ name: body.name });
      send(res, 201, 'application/json', JSON.stringify({ name: body.name }));
      return;
    }
  }

  send(res, 404, 'text/plain', 'not found');
});

server.listen(PORT, '127.0.0.1', () => {
  process.stdout.write(`fixture listening on ${server.address().port}\n`);
});

module.exports = server;
