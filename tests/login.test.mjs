import test from 'node:test';
import assert from 'node:assert/strict';

async function loadHandler() {
  // Ensure a clean import for env-dependent module behavior.
  const mod = await import('../src/pages/api/login.js?test=' + Date.now());
  return mod.default;
}

function makeRes() {
  return {
    statusCode: 0,
    headers: {},
    body: undefined,
    setHeader(k, v) { this.headers[k.toLowerCase()] = v; },
    status(code) { this.statusCode = code; return this; },
    json(payload) { this.body = payload; return this; },
  };
}

test('rejects non-POST', async () => {
  process.env.DEMO_USER_EMAIL = 'user@example.com';
  process.env.DEMO_USER_PASSWORD = 'test-password';
  const handler = await loadHandler();
  const res = makeRes();
  await handler({ method: 'GET', body: {} }, res);
  assert.equal(res.statusCode, 405);
  assert.equal(res.headers['allow'], 'POST');
});

test('returns 503 when credentials not configured', async () => {
  delete process.env.DEMO_USER_EMAIL;
  delete process.env.DEMO_USER_PASSWORD;
  const handler = await loadHandler();
  const res = makeRes();
  await handler({ method: 'POST', body: { email: 'a@b.com', password: 'x' } }, res);
  assert.equal(res.statusCode, 503);
});

test('rejects invalid credentials', async () => {
  process.env.DEMO_USER_EMAIL = 'user@example.com';
  process.env.DEMO_USER_PASSWORD = 'test-password';
  const handler = await loadHandler();
  const res = makeRes();
  await handler({ method: 'POST', body: { email: 'user@example.com', password: 'wrong' } }, res);
  assert.equal(res.statusCode, 401);
  assert.deepEqual(res.body, { ok: false, error: 'Invalid credentials' });
  assert.equal(res.headers['set-cookie'], undefined);
});

test('accepts valid credentials and sets httpOnly secure cookie', async () => {
  process.env.DEMO_USER_EMAIL = 'user@example.com';
  process.env.DEMO_USER_PASSWORD = 'test-password';
  const handler = await loadHandler();
  const res = makeRes();
  await handler({ method: 'POST', body: { email: 'user@example.com', password: 'test-password' } }, res);
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { ok: true });
  const cookie = res.headers['set-cookie'] || '';
  assert.match(cookie, /auth_session=/);
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Lax/);
  assert.match(cookie, /Secure/);
  assert.match(cookie, /Path=\//);
});
