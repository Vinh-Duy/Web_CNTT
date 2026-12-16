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
  // Exercise the loopback server even when CI sets its own deployment URL.
  for (const key of ['PUBLIC_ORIGIN', 'UFOLIGO_WEB_ORIGIN', 'RENDER', 'RENDER_EXTERNAL_URL']) delete process.env[key];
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
  const newFaculty = 'Khoa Ngôn ngữ và Văn hóa Việt Nam và Đông Nam Á';
  const oldFaculty = 'Ngôn ngữ và Văn hóa các nước Đông Nam Á';
  const bob = { name:'Sinh Viên Thứ Hai', studentId:'25040002', faculty:newFaculty, email:'bob@example.test', password:'another-horse-2026' };

  try {
    const { faculties } = await (await request('/api/config')).json();
    assert.deepEqual(faculties.filter(name => name.includes('Đông Nam Á')), [newFaculty]);
    assert.deepEqual((await (await request('/api/reviews')).json()).items, []);
    assert.equal((await post('/api/reviews', { rating:5, comment:'Trang giúp mình theo dõi hồ sơ.' })).status, 401);
    const registered = await post('/api/auth/register', alice);
    assert.equal(registered.status, 201);
    const aliceCookie = registered.headers.get('set-cookie').split(';')[0];
    const profile = await request('/api/me', {}, aliceCookie);
    assert.equal((await profile.json()).user.studentId, alice.studentId);
    const db = new DatabaseSync(path.join(dataDir, 'ufoligo.sqlite'));
    assert.match(db.prepare('SELECT password_hash FROM users WHERE email = ?').get(alice.email).password_hash, /^scrypt:/);
    db.close();

    assert.equal((await post('/api/reviews', { rating:0, comment:'Một nhận xét đủ dài.' }, aliceCookie)).status, 400);
    assert.equal((await post('/api/reviews', { rating:5, comment:'Ngắn' }, aliceCookie)).status, 400);
    const firstReview = await post('/api/reviews', { rating:5, comment:'Trang giúp mình theo dõi hồ sơ rõ hơn.' }, aliceCookie);
    assert.equal(firstReview.status, 201);
    assert.equal((await firstReview.json()).review.rating, 5);
    const revisedReview = await post('/api/reviews', { rating:4, comment:'Mình muốn phần tìm kiếm dễ dùng hơn.' }, aliceCookie);
    assert.equal(revisedReview.status, 200);
    const reviewList = await (await request('/api/reviews', {}, aliceCookie)).json();
    assert.equal(reviewList.items.length, 1);
    assert.equal(reviewList.mine.comment, 'Mình muốn phần tìm kiếm dễ dùng hơn.');
    assert.equal(reviewList.items[0].isMine, true);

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
    const publicReviews = await (await request('/api/reviews')).json();
    assert.equal(publicReviews.items.length, 1);
    assert.equal(publicReviews.mine, null);
    assert.equal('email' in publicReviews.items[0], false);
    assert.equal((await request('/api/evidence', {}, aliceCookie)).status, 401);
    assert.equal((await post('/api/auth/login', { email:alice.email, password:'wrong-password' })).status, 401);
    const relogin = await post('/api/auth/login', { email:alice.email, password:alice.password });
    assert.equal(relogin.status, 200);
    const newAliceCookie = relogin.headers.get('set-cookie').split(';')[0];
    const restored = await request('/api/evidence', {}, newAliceCookie);
    assert.equal((await restored.json()).items[0].id, item.id);
    assert.equal((await (await request('/api/reviews', {}, newAliceCookie)).json()).mine.rating, 4);

    const second = await post('/api/auth/register', bob);
    assert.equal(second.status, 201);
    assert.equal((await second.json()).user.faculty, newFaculty);
    const bobCookie = second.headers.get('set-cookie').split(';')[0];
    // Simulate a profile saved before the faculty was renamed.
    const legacyDb = new DatabaseSync(path.join(dataDir, 'ufoligo.sqlite'));
    legacyDb.prepare('UPDATE users SET faculty = ? WHERE email = ?').run(oldFaculty, bob.email);
    legacyDb.close();
    assert.equal((await (await request('/api/me', {}, bobCookie)).json()).user.faculty, newFaculty);
    const login = await post('/api/auth/login', { email:bob.email, password:bob.password });
    assert.equal((await login.json()).user.faculty, newFaculty);
    const bobReviews = await (await request('/api/reviews', {}, bobCookie)).json();
    assert.equal(bobReviews.mine, null);
    assert.equal(bobReviews.items[0].isMine, false);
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
