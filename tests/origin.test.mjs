import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { request } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const profile = {
  name: 'Sinh Viên Kiểm Thử', studentId: '25040010', faculty: 'Ngôn ngữ và Văn hóa Anh',
  email: 'student@example.test', password: 'registration-test-2026'
};

async function setup(t, publicOrigin, deployment = {}) {
  const dataDir = await mkdtemp(join(tmpdir(), 'ufoligo-origin-'));
  const keys = ['UFOLIGO_DATA_DIR', 'PUBLIC_ORIGIN', 'UFOLIGO_WEB_ORIGIN', 'RENDER', 'RENDER_EXTERNAL_URL'];
  const previous = Object.fromEntries(keys.map(key => [key, process.env[key]]));
  let server;
  t.after(async () => {
    if (server?.listening) await new Promise(resolve => server.close(resolve));
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    await rm(dataDir, { recursive: true, force: true });
  });
  keys.forEach(key => { delete process.env[key]; });
  Object.assign(process.env, deployment, { UFOLIGO_DATA_DIR: dataDir });
  if (publicOrigin) process.env.PUBLIC_ORIGIN = publicOrigin;
  // The server opens its database and reads configuration on module load.
  const { createServer } = await import(`../server/server.mjs?test=${encodeURIComponent(dataDir)}`);
  server = createServer().listen(0, '127.0.0.1');
  await once(server, 'listening');
  const port = server.address().port;

  // Send the public Host header over loopback, just as a reverse proxy would.
  function post(action, headers, body = {}) {
    return new Promise((resolve, reject) => {
      const req = request({
        hostname: '127.0.0.1', port, path: `/api/auth/${action}`, method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers }
      }, res => {
        let response = '';
        res.setEncoding('utf8');
        res.on('data', chunk => { response += chunk; });
        res.on('end', () => resolve({ status: res.statusCode, cookie: res.headers['set-cookie']?.[0], response }));
      });
      req.on('error', reject);
      req.end(JSON.stringify(body));
    });
  }
  return { post, port };
}

test('HTTPS registration behind a proxy works without PUBLIC_ORIGIN and keeps secure session cookies', async t => {
  const { post, port } = await setup(t);
  const headers = { Host: 'campus.test', Origin: 'https://campus.test', 'X-Forwarded-Proto': 'https' };
  for (const Origin of ['https://elsewhere.test', 'https://campus.test:444', 'null', 'https://ufoligo.vercel.app']) {
    assert.equal((await post('register', { ...headers, Origin }, profile)).status, 403);
  }
  const signup = await post('register', headers, profile);
  assert.equal(signup.status, 201);
  assert.match(signup.cookie, /; Secure\b/);
  const logout = await post('logout', { ...headers, Cookie: signup.cookie.split(';')[0] });
  assert.equal(logout.status, 200);
  assert.match(logout.cookie, /; Secure\b/);
  const login = await post('login', headers, profile);
  assert.equal(login.status, 200);
  assert.match(login.cookie, /; Secure\b/);
  const local = await post('login', { Origin: `http://127.0.0.1:${port}` }, profile);
  assert.equal(local.status, 200);
  assert.doesNotMatch(local.cookie, /; Secure\b/);
});

test('the Vercel site can sign up and sign in through its Render API, but unrelated origins cannot', async t => {
  const { post } = await setup(t, 'https://backend.test/', {
    RENDER: 'true', RENDER_EXTERNAL_URL: 'https://backend.test'
  });
  const headers = { Host: 'backend.test', Origin: 'https://ufoligo.vercel.app' };
  for (const Origin of ['http://ufoligo.vercel.app', 'https://other.vercel.app', 'https://ufoligo.vercel.app.example.test', 'null']) {
    const blocked = await post('register', { ...headers, Origin, 'X-Forwarded-Host': 'other.vercel.app' }, profile);
    assert.equal(blocked.status, 403);
    assert.equal(blocked.cookie, undefined);
  }
  const empty = await post('register', headers);
  assert.equal(empty.status, 400);
  assert.match(JSON.parse(empty.response).error, /Họ tên/);
  const signup = await post('register', headers, profile);
  assert.equal(signup.status, 201);
  assert.match(signup.cookie, /; Secure\b/);
  const logout = await post('logout', { ...headers, Cookie: signup.cookie.split(';')[0] });
  assert.equal(logout.status, 200);
  assert.equal((await post('login', headers, profile)).status, 200);
  assert.equal((await post('login', { ...headers, Origin: 'https://backend.test' }, profile)).status, 200);
});

test('a custom frontend replaces the default Vercel site on Render', async t => {
  const { post } = await setup(t, undefined, {
    RENDER: 'true', RENDER_EXTERNAL_URL: 'https://backend.test', UFOLIGO_WEB_ORIGIN: ' https://www.campus.test/ '
  });
  const Host = 'backend.test';
  assert.equal((await post('register', { Host, Origin: 'https://ufoligo.vercel.app' }, profile)).status, 403);
  assert.equal((await post('register', { Host, Origin: 'https://www.campus.test' }, profile)).status, 201);
});

test('Render can restrict forms to its own public URL', async t => {
  const { post } = await setup(t, undefined, {
    RENDER: 'true', RENDER_EXTERNAL_URL: 'https://backend.test', UFOLIGO_WEB_ORIGIN: ''
  });
  const Host = 'backend.test';
  assert.equal((await post('register', { Host, 'Sec-Fetch-Site': 'cross-site' }, profile)).status, 403);
  assert.equal((await post('register', { Host, Origin: 'https://ufoligo.vercel.app' }, profile)).status, 403);
  assert.equal((await post('register', { Host, Origin: 'https://backend.test' }, profile)).status, 201);
});

test('a trailing slash in PUBLIC_ORIGIN does not block same-origin registration', async t => {
  const { post } = await setup(t, 'https://portfolio.test/');
  const headers = { Host: 'portfolio.test', Origin: 'https://portfolio.test', 'X-Forwarded-Proto': 'https' };
  assert.equal((await post('register', { ...headers, Origin: 'https://elsewhere.test' }, profile)).status, 403);
  const signup = await post('register', headers, profile);
  assert.equal(signup.status, 201);
  assert.match(signup.cookie, /; Secure\b/);
});
