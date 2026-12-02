const test = require('node:test');
const assert = require('node:assert');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const { createApp } = require('../app');

// No database here, on purpose: the site has to cope without one.
let listener;
let apollo;
let base;

const post = (url, body) => fetch(base + url, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: typeof body === 'string' ? body : JSON.stringify(body),
});

test.before(async () => {
  const created = await createApp();
  apollo = created.apollo;
  await new Promise((resolve) => { listener = created.app.listen(0, '127.0.0.1', resolve); });
  base = `http://127.0.0.1:${listener.address().port}`;
});

test.after(async () => {
  await apollo.stop();
  listener.closeAllConnections();
  listener.close();
});

test('the health check passes without a database', async () => {
  const response = await fetch(`${base}/healthz`);
  assert.strictEqual(response.status, 200);
  assert.deepStrictEqual(await response.json(), { ok: true, database: false });
});

test('GraphQL answers quickly and clearly without a database', async () => {
  const started = Date.now();
  const { errors } = await (await post('/graphql', { query: 'mutation { demoLogin { token } }' })).json();
  assert.strictEqual(errors[0].extensions.code, 'UNAVAILABLE');
  assert.ok(Date.now() - started < 1000);
});

test('location lookup checks its input and copes without a key', async () => {
  for (const address of [undefined, '', '   ', 'x'.repeat(101), { $gt: '' }, ['Paris']]) {
    assert.strictEqual((await post('/api/location', { address })).status, 400);
  }
  assert.strictEqual((await post('/api/location', { address: 'Paris' })).status, 503);
});

test('broken JSON gets a plain 400 with no stack trace', async () => {
  const response = await post('/api/location', '{"address":');
  assert.strictEqual(response.status, 400);
  assert.deepStrictEqual(await response.json(), { message: 'Bad request' });
});

test('production refuses to start without a JWT secret', () => {
  const env = { ...process.env, NODE_ENV: 'production' };
  delete env.JWT_SECRET;
  const { status, stderr } = spawnSync(process.execPath, ['-e', "require('./utils/auth')"], { cwd: path.join(__dirname, '..'), env });
  assert.notStrictEqual(status, 0);
  assert.match(String(stderr), /JWT_SECRET/);
});

test('logins only accept tokens signed with our secret', async () => {
  const { authMiddleware, signToken } = require('../utils/auth');
  const user = { _id: 'u1', username: 'ana', email: 'a@example.com' };
  const check = (token) => authMiddleware({ req: { headers: { authorization: `Bearer ${token}` } } }).then((req) => req.user);
  const part = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const good = signToken(user);
  assert.strictEqual((await check(good)).username, 'ana');
  const [head, , sig] = good.split('.');
  const tampered = [head, part({ data: { ...user, username: 'admin' }, exp: 9999999999 }), sig].join('.');
  for (const token of [part({ alg: 'none' }) + '.' + part({ data: user }) + '.', tampered, 'nonsense']) {
    assert.strictEqual(await check(token), undefined);
  }
});

test('GraphQL refuses requests a browser could forge from another site', async () => {
  const response = await fetch(`${base}/graphql?query=%7Bme%7Busername%7D%7D`);
  assert.strictEqual(response.status, 400);
});
