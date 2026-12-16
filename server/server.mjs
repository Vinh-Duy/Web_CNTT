import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createReadStream } from 'node:fs';
import { readFile, writeFile, unlink, stat } from 'node:fs/promises';
import { pipeline } from 'node:stream/promises';
import { randomUUID } from 'node:crypto';
import { openDatabase } from './db.mjs';
import { hashPassword, verifyPassword, getUser, createSession, clearSession } from './auth.mjs';

const projectDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.resolve(projectDir, process.env.NODE_ENV === 'production' ? 'dist' : '.');
const dataDir = path.resolve(process.env.UFOLIGO_DATA_DIR || path.join(projectDir, 'data'));
const db = openDatabase(dataDir);
const port = Number(process.env.PORT || 4173);
const host = process.env.HOST || (process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1');
const onRender = process.env.RENDER === 'true' || Boolean(process.env.RENDER_EXTERNAL_URL);
const publicOrigin = configuredOrigin(process.env.PUBLIC_ORIGIN || process.env.RENDER_EXTERNAL_URL);
// Vercel proxies /api to Render. The browser keeps the site's Origin, while
// the server receives the backend Host. Only trust this specific frontend.
const webOrigin = configuredOrigin(process.env.UFOLIGO_WEB_ORIGIN ?? (onRender ? 'https://ufoligo.vercel.app' : ''));
const vietnamAndSoutheastAsia = 'Khoa Ngôn ngữ và Văn hóa Việt Nam và Đông Nam Á';
// Older profiles and forms opened before the rename can still carry the old label.
const facultyName = value => value === 'Ngôn ngữ và Văn hóa các nước Đông Nam Á' ? vietnamAndSoutheastAsia : value;
const faculties = [
  'Ngôn ngữ và Văn hóa Anh', 'Ngôn ngữ và Văn hóa Pháp', 'Ngôn ngữ và Văn hóa Đức',
  'Ngôn ngữ và Văn hóa Trung Quốc', 'Ngôn ngữ và Văn hóa Nhật Bản',
  'Ngôn ngữ và Văn hóa Hàn Quốc', 'Ngôn ngữ và Văn hóa Nga',
  'Ngôn ngữ và Văn hóa Ả Rập', vietnamAndSoutheastAsia,
  'Giáo dục và Quốc tế'
];
const attempts = new Map();

const json = (res, status, body) => {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
};
const fail = (res, status, message) => json(res, status, { error: message });
const text = value => typeof value === 'string' ? value.trim() : '';
const validDate = value => {
  if (!value) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
};
const publicUser = row => row && ({ id: row.id, name: row.name, studentId: row.studentId, faculty: facultyName(row.faculty), email: row.email });
const evidenceView = row => ({ id: row.id, title: row.title, criterion: row.criterion, organization: row.organization, occurredOn: row.occurred_on, dueOn: row.due_on, days: row.days, completed: !!row.completed, fileName: row.file_name, fileType: row.file_type, fileSize: row.file_size, createdAt: row.created_at });
const reviewView = (row, userId) => ({ rating: row.rating, comment: row.comment, createdAt: row.created_at, updatedAt: row.updated_at, isMine: row.user_id === userId });

function rateLimited(key) {
  const now = Date.now();
  const row = attempts.get(key) || { count: 0, until: now + 15 * 60000 };
  if (row.until < now) { row.count = 0; row.until = now + 15 * 60000; }
  row.count += 1;
  attempts.set(key, row);
  return row.count > 10;
}

async function bodyBuffer(req, maxBytes) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > maxBytes) { const error = new Error('Tệp hoặc dữ liệu quá lớn.'); error.status = 413; throw error; }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function bodyJson(req) {
  if (!String(req.headers['content-type'] || '').startsWith('application/json')) { const error = new Error('Yêu cầu phải là JSON.'); error.status = 415; throw error; }
  try { return JSON.parse((await bodyBuffer(req, 64 * 1024)).toString('utf8')); }
  catch (error) { if (error.status) throw error; const invalid = new Error('Dữ liệu JSON không hợp lệ.'); invalid.status = 400; throw invalid; }
}

function configuredOrigin(value) {
  if (!value?.trim()) return null;
  const url = new URL(value.trim());
  if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) {
    throw new Error('Địa chỉ website phải bắt đầu bằng http:// hoặc https:// và không chứa thông tin đăng nhập.');
  }
  return url.origin;
}

function isHttps(req) {
  return onRender || publicOrigin?.startsWith('https://') || req.socket.encrypted === true ||
    req.headers['x-forwarded-proto']?.split(',')[0].trim() === 'https';
}

function originAllowed(req, secure) {
  const origin = req.headers.origin;
  if (origin === undefined) return req.headers['sec-fetch-site'] !== 'cross-site';
  if (webOrigin && origin === webOrigin) return true;
  if (publicOrigin) return origin === publicOrigin;
  const host = req.headers.host;
  if (!host || /[\s\\/?#@,]/.test(host)) return false;
  const expected = URL.parse(`${secure ? 'https' : 'http'}://${host}`);
  return origin === expected?.origin;
}

function validateEvidence(input) {
  const title = text(input.title);
  const criterion = text(input.criterion);
  const organization = text(input.organization);
  const occurredOn = text(input.occurredOn);
  const dueOn = text(input.dueOn);
  const days = criterion === 'A4' ? Number(input.days) : 1;
  if (!title || title.length > 120) return 'Tên minh chứng cần từ 1 đến 120 ký tự.';
  if (!['A1', 'A2', 'A3', 'A4'].includes(criterion)) return 'Nhóm tiêu chí không hợp lệ.';
  if (organization.length > 120) return 'Tên đơn vị quá dài.';
  if (!validDate(occurredOn) || !validDate(dueOn)) return 'Ngày không hợp lệ.';
  if (!Number.isInteger(days) || days < 1 || days > 365) return 'Số ngày thực tập phải từ 1 đến 365.';
  return { title, criterion, organization, occurredOn, dueOn, days, completed: !!input.completed };
}

function sniffType(buffer) {
  if (buffer.length >= 4 && buffer.subarray(0, 4).toString() === '%PDF') return 'application/pdf';
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'image/jpeg';
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) return 'image/png';
  if (buffer.length >= 12 && buffer.subarray(0,4).toString() === 'RIFF' && buffer.subarray(8,12).toString() === 'WEBP') return 'image/webp';
  return null;
}

async function routeApi(req, res, pathname, secure) {
  const method = req.method;
  if (!['GET', 'HEAD'].includes(method) && !originAllowed(req, secure)) {
    return fail(res, 403, 'Địa chỉ trang đang mở chưa được máy chủ cho phép. Hãy mở lại UfoliGo từ trang chính thức rồi thử lại.');
  }
  if (pathname === '/api/config' && method === 'GET') return json(res, 200, { googleEnabled: false, faculties });
  if (pathname === '/api/me' && method === 'GET') return json(res, 200, { user: publicUser(getUser(db, req)) });
  if (pathname === '/api/reviews' && method === 'GET') {
    const user = getUser(db, req);
    const rows = db.prepare('SELECT user_id, rating, comment, created_at, updated_at FROM reviews ORDER BY updated_at DESC LIMIT 6').all();
    const mine = user && db.prepare('SELECT user_id, rating, comment, created_at, updated_at FROM reviews WHERE user_id = ?').get(user.id);
    return json(res, 200, { items: rows.map(row => reviewView(row, user?.id)), mine: mine ? reviewView(mine, user.id) : null });
  }

  if (pathname === '/api/auth/register' && method === 'POST') {
    const input = await bodyJson(req);
    const name = text(input.name), studentId = text(input.studentId), faculty = facultyName(text(input.faculty));
    const email = text(input.email).toLowerCase(), password = String(input.password || '');
    if (rateLimited(`register:${req.socket.remoteAddress}:${email}`)) return fail(res, 429, 'Bạn đã thử quá nhiều lần. Vui lòng quay lại sau.');
    if (name.length < 2 || name.length > 100) return fail(res, 400, 'Họ tên cần từ 2 đến 100 ký tự.');
    if (!/^\d{8}$/.test(studentId)) return fail(res, 400, 'Mã số sinh viên phải gồm 8 chữ số.');
    if (!faculties.includes(faculty)) return fail(res, 400, 'Vui lòng chọn khoa hợp lệ.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return fail(res, 400, 'Email không hợp lệ.');
    if (password.length < 10 || password.length > 128) return fail(res, 400, 'Mật khẩu cần từ 10 đến 128 ký tự.');
    if (db.prepare('SELECT 1 FROM users WHERE email = ? OR student_id = ?').get(email, studentId)) return fail(res, 409, 'Email hoặc mã số sinh viên đã được sử dụng.');
    const id = randomUUID(), now = new Date().toISOString(), passwordHash = await hashPassword(password);
    try { db.prepare('INSERT INTO users (id,name,student_id,faculty,email,password_hash,created_at) VALUES (?,?,?,?,?,?,?)').run(id,name,studentId,faculty,email,passwordHash,now); }
    catch { return fail(res, 409, 'Email hoặc mã số sinh viên đã được sử dụng.'); }
    createSession(db, req, res, id, secure);
    return json(res, 201, { user: { id, name, studentId, faculty, email } });
  }

  if (pathname === '/api/auth/login' && method === 'POST') {
    const input = await bodyJson(req);
    const email = text(input.email).toLowerCase(), password = String(input.password || '');
    if (rateLimited(`login:${req.socket.remoteAddress}:${email}`)) return fail(res, 429, 'Bạn đã thử quá nhiều lần. Vui lòng quay lại sau.');
    const row = db.prepare('SELECT id, name, student_id AS studentId, faculty, email, password_hash AS passwordHash FROM users WHERE email = ?').get(email);
    if (!row || !(await verifyPassword(password, row.passwordHash))) return fail(res, 401, 'Email hoặc mật khẩu không đúng.');
    createSession(db, req, res, row.id, secure);
    return json(res, 200, { user: publicUser(row) });
  }

  if (pathname === '/api/auth/logout' && method === 'POST') { clearSession(db, req, res, secure); return json(res, 200, { ok: true }); }
  const user = getUser(db, req);
  if (!user) return fail(res, 401, 'Vui lòng đăng nhập để tiếp tục.');

  if (pathname === '/api/reviews' && method === 'POST') {
    const input = await bodyJson(req);
    const rating = Number(input?.rating);
    const comment = text(input?.comment);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return fail(res, 400, 'Vui lòng chọn từ 1 đến 5 sao.');
    if (comment.length < 10 || comment.length > 600) return fail(res, 400, 'Nhận xét cần từ 10 đến 600 ký tự.');
    if (rateLimited(`review:${user.id}`)) return fail(res, 429, 'Bạn đã gửi quá nhiều lần. Vui lòng quay lại sau.');
    const now = new Date().toISOString();
    const existing = db.prepare('SELECT 1 FROM reviews WHERE user_id = ?').get(user.id);
    db.prepare(`INSERT INTO reviews (user_id,rating,comment,created_at,updated_at) VALUES (?,?,?,?,?)
      ON CONFLICT(user_id) DO UPDATE SET rating=excluded.rating,comment=excluded.comment,updated_at=excluded.updated_at`)
      .run(user.id,rating,comment,now,now);
    const row = db.prepare('SELECT user_id, rating, comment, created_at, updated_at FROM reviews WHERE user_id = ?').get(user.id);
    return json(res, existing ? 200 : 201, { review: reviewView(row, user.id) });
  }

  if (pathname === '/api/evidence' && method === 'GET') {
    const rows = db.prepare('SELECT * FROM evidence WHERE user_id = ? ORDER BY created_at DESC').all(user.id);
    return json(res, 200, { items: rows.map(evidenceView) });
  }
  if (pathname === '/api/evidence' && method === 'POST') {
    const value = validateEvidence(await bodyJson(req));
    if (typeof value === 'string') return fail(res, 400, value);
    const id = randomUUID(), now = new Date().toISOString();
    db.prepare(`INSERT INTO evidence (id,user_id,title,criterion,organization,occurred_on,due_on,days,completed,created_at,updated_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`).run(id,user.id,value.title,value.criterion,value.organization,value.occurredOn,value.dueOn,value.days,value.completed ? 1 : 0,now,now);
    return json(res, 201, { item: evidenceView(db.prepare('SELECT * FROM evidence WHERE id = ?').get(id)) });
  }
  if (pathname === '/api/evidence/export.csv' && method === 'GET') {
    const rows = db.prepare('SELECT * FROM evidence WHERE user_id = ? ORDER BY criterion, occurred_on, created_at').all(user.id);
    const csvCell = value => { const raw = String(value ?? ''); const guarded = /^[=+@\-\t\r]/.test(raw) ? `'${raw}` : raw; return `"${guarded.replaceAll('"','""')}"`; };
    const lines = [['Tiêu chí','Tên minh chứng','Đơn vị','Ngày tham gia','Hạn','Số ngày A4','Đã hoàn thành','Tên tệp'].map(csvCell).join(',')];
    for (const row of rows) lines.push([row.criterion,row.title,row.organization,row.occurred_on,row.due_on,row.criterion === 'A4' ? row.days : '',row.completed ? 'Có' : 'Chưa',row.file_name || ''].map(csvCell).join(','));
    res.writeHead(200, {'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="ufoligo-ho-so.csv"','Cache-Control':'no-store'});
    return res.end(`\uFEFF${lines.join('\r\n')}`);
  }
  const match = pathname.match(/^\/api\/evidence\/([a-f0-9-]{36})(\/file)?$/);
  if (!match) return fail(res, 404, 'Không tìm thấy.');
  const row = db.prepare('SELECT * FROM evidence WHERE id = ? AND user_id = ?').get(match[1], user.id);
  if (!row) return fail(res, 404, 'Không tìm thấy minh chứng.');
  const fileRoute = !!match[2];

  if (fileRoute && method === 'GET') {
    if (!row.file_key) return fail(res, 404, 'Minh chứng chưa có tệp.');
    const bytes = await readFile(path.join(dataDir, 'uploads', row.file_key));
    res.writeHead(200, {'Content-Type':row.file_type,'Content-Length':bytes.length,'Content-Disposition':`attachment; filename*=UTF-8''${encodeURIComponent(row.file_name)}`,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
    return res.end(bytes);
  }
  if (fileRoute && method === 'PUT') {
    const bytes = await bodyBuffer(req, 10 * 1024 * 1024);
    const fileType = sniffType(bytes);
    if (!fileType) return fail(res, 415, 'Chỉ hỗ trợ PDF, JPG, PNG hoặc WebP.');
    const fileName = text(decodeURIComponent(String(req.headers['x-file-name'] || 'minh-chung'))).replace(/[\\/\x00-\x1f\x7f]/g, '').slice(0, 120) || 'minh-chung';
    const fileKey = randomUUID();
    await writeFile(path.join(dataDir, 'uploads', fileKey), bytes, { mode: 0o600, flag: 'wx' });
    db.prepare('UPDATE evidence SET file_key=?,file_name=?,file_type=?,file_size=?,updated_at=? WHERE id=? AND user_id=?').run(fileKey,fileName,fileType,bytes.length,new Date().toISOString(),row.id,user.id);
    if (row.file_key) await unlink(path.join(dataDir, 'uploads', row.file_key)).catch(() => {});
    return json(res, 200, { item: evidenceView(db.prepare('SELECT * FROM evidence WHERE id = ?').get(row.id)) });
  }
  if (!fileRoute && method === 'PATCH') {
    const input = await bodyJson(req);
    const value = validateEvidence({ ...evidenceView(row), ...input });
    if (typeof value === 'string') return fail(res, 400, value);
    db.prepare(`UPDATE evidence SET title=?,criterion=?,organization=?,occurred_on=?,due_on=?,days=?,completed=?,updated_at=? WHERE id=? AND user_id=?`)
      .run(value.title,value.criterion,value.organization,value.occurredOn,value.dueOn,value.days,value.completed ? 1 : 0,new Date().toISOString(),row.id,user.id);
    return json(res, 200, { item: evidenceView(db.prepare('SELECT * FROM evidence WHERE id = ?').get(row.id)) });
  }
  if (!fileRoute && method === 'DELETE') {
    db.prepare('DELETE FROM evidence WHERE id = ? AND user_id = ?').run(row.id,user.id);
    if (row.file_key) await unlink(path.join(dataDir, 'uploads', row.file_key)).catch(() => {});
    return json(res, 200, { ok: true });
  }
  return fail(res, 405, 'Phương thức không được hỗ trợ.');
}

// Browsers request individual byte ranges to start playback and seek through the MP4.
async function streamVideo(req, res, target) {
  const { size } = await stat(target);
  const range = req.method === 'GET' && req.headers.range?.match(/^bytes=(\d*)-(\d*)$/i);
  const headers = { 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes' };
  let start = 0;
  let end = size - 1;
  if (range) {
    start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
    if (range[1] && range[2]) end = Math.min(end, Number(range[2]));
    if (start > end) {
      res.writeHead(416, { 'Content-Range': `bytes */${size}` });
      return res.end();
    }
    headers['Content-Range'] = `bytes ${start}-${end}/${size}`;
  }
  res.writeHead(range ? 206 : 200, { ...headers, 'Content-Length': end - start + 1 });
  if (req.method === 'HEAD') return res.end();
  await pipeline(createReadStream(target, { start, end }), res);
}

const mime = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.svg':'image/svg+xml', '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.webp':'image/webp', '.ico':'image/x-icon' };
async function staticFile(req, res, pathname) {
  const target = path.resolve(publicDir, `.${pathname === '/' ? '/index.html' : pathname}`);
  if (!target.startsWith(`${publicDir}${path.sep}`)) return fail(res, 403, 'Đường dẫn không hợp lệ.');
  if (pathname === '/assets/ufoligo.mp4') {
    try { await streamVideo(req, res, target); }
    catch { if (!res.headersSent) fail(res, 404, 'Không tìm thấy video.'); }
    return;
  }
  if (!mime[path.extname(target)]) return fail(res, 404, 'Không tìm thấy.');
  try {
    const bytes = await readFile(target);
    res.writeHead(200, {'Content-Type':mime[path.extname(target)],'Content-Length':bytes.length,'Cache-Control':'no-cache'});
    res.end(req.method === 'HEAD' ? undefined : bytes);
  } catch { fail(res, 404, 'Không tìm thấy.'); }
}

export function createServer() {
  return http.createServer(async (req, res) => {
    const secure = isHttps(req);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'");
    if (secure) res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    try {
      const pathname = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`).pathname;
      if (pathname.startsWith('/api/')) await routeApi(req, res, pathname, secure);
      else if (['GET','HEAD'].includes(req.method)) await staticFile(req, res, pathname);
      else fail(res, 405, 'Phương thức không được hỗ trợ.');
    } catch (error) {
      if (!res.headersSent) fail(res, error.status || 500, error.status ? error.message : 'Có lỗi máy chủ. Vui lòng thử lại.');
      else res.destroy();
      if (!error.status) console.error(error);
    }
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  createServer().listen(port, host, () => console.log(`UfoliGo listening on ${host}:${port}`));
}
