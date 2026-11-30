import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { once } from 'node:events';
import { DatabaseSync } from 'node:sqlite';

test('accounts persist evidence and isolate private files', async () => {
  const dataDir = await mkdtemp(path.join(tmpdir(), 'ufoligo-test-'));
  process.env.UFOLIGO_DATA_DIR = dataDir;
  const { createServer } = await import('../server/server.mjs');
  const server = createServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = `http://127.0.0.1:${server.address().port}`;
  const request = (route, options = {}, cookie = '') => fetch(`${origin}${route}`, {
    ...options,
    headers: { Origin: origin, ...(cookie ? { Cookie: cookie } : {}), ...(options.headers || {}) }
  });
  const post = (route, body, cookie = '') => request(route, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }, cookie);
  const alice = { name:'Sinh Viên Kiểm Thử', studentId:'25040001', faculty:'Ngôn ngữ và Văn hóa Anh', email:'alice@example.test', password:'correct-horse-2026' };
  const bob = { name:'Sinh Viên Thứ Hai', studentId:'25040002', faculty:'Giáo dục và Quốc tế', email:'bob@example.test', password:'another-horse-2026' };

  try {
    const registered = await post('/api/auth/register', alice);
    assert.equal(registered.status, 201);
    const aliceCookie = registered.headers.get('set-cookie').split(';')[0];
    const profile = await request('/api/me', {}, aliceCookie);
    assert.equal((await profile.json()).user.studentId, alice.studentId);
    const db = new DatabaseSync(path.join(dataDir, 'ufoligo.sqlite'));
    assert.match(db.prepare('SELECT password_hash FROM users WHERE email = ?').get(alice.email).password_hash, /^scrypt:/);
    db.close();

    const created = await post('/api/evidence', { title:'Thực tập kiểm thử', criterion:'A4', days:15, dueOn:'2026-12-20', completed:true }, aliceCookie);
    assert.equal(created.status, 201);
    const item = (await created.json()).item;
    assert.equal(item.days, 15);
    const png = Buffer.from([137,80,78,71,13,10,26,10,0,0,0,0]);
    const upload = await request(`/api/evidence/${item.id}/file`, { method:'PUT', headers:{'Content-Type':'image/png','X-File-Name':encodeURIComponent('minh-chung.png')}, body:png }, aliceCookie);
    assert.equal(upload.status, 200);
    assert.equal((await upload.json()).item.fileName, 'minh-chung.png');
    const file = await request(`/api/evidence/${item.id}/file`, {}, aliceCookie);
    assert.equal(file.status, 200);
    assert.deepEqual(Buffer.from(await file.arrayBuffer()), png);

    const logout = await request('/api/auth/logout', { method:'POST' }, aliceCookie);
    assert.equal(logout.status, 200);
    assert.equal((await request('/api/evidence', {}, aliceCookie)).status, 401);
    assert.equal((await post('/api/auth/login', { email:alice.email, password:'wrong-password' })).status, 401);
    const relogin = await post('/api/auth/login', { email:alice.email, password:alice.password });
    assert.equal(relogin.status, 200);
    const newAliceCookie = relogin.headers.get('set-cookie').split(';')[0];
    const restored = await request('/api/evidence', {}, newAliceCookie);
    assert.equal((await restored.json()).items[0].id, item.id);

    const second = await post('/api/auth/register', bob);
    assert.equal(second.status, 201);
    const bobCookie = second.headers.get('set-cookie').split(';')[0];
    assert.deepEqual((await (await request('/api/evidence', {}, bobCookie)).json()).items, []);
    assert.equal((await request(`/api/evidence/${item.id}/file`, {}, bobCookie)).status, 404);
    assert.equal((await request(`/api/evidence/${item.id}`, { method:'DELETE' }, bobCookie)).status, 404);
    assert.equal((await request('/api/evidence/export.csv', {}, bobCookie)).status, 200);
  } finally {
    server.close();
    await once(server, 'close');
    await rm(dataDir, { recursive:true, force:true });
  }
});
