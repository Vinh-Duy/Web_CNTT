import { randomBytes, createHash, scrypt as rawScrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(rawScrypt);
export const SESSION_DAYS = 30;
export const cookieName = 'ufoligo_session';

export async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const key = await scrypt(password, salt, 64);
  return `scrypt:${salt}:${key.toString('hex')}`;
}

export async function verifyPassword(password, encoded) {
  const [method, salt, hex] = String(encoded || '').split(':');
  if (method !== 'scrypt' || !salt || !hex || hex.length !== 128) return false;
  const stored = Buffer.from(hex, 'hex');
  const candidate = await scrypt(password, salt, stored.length);
  return timingSafeEqual(stored, candidate);
}

export function tokenHash(token) {
  return createHash('sha256').update(token).digest('hex');
}

export function readCookie(req) {
  const raw = req.headers.cookie || '';
  const value = raw.split(';').map(s => s.trim()).find(s => s.startsWith(`${cookieName}=`));
  return value?.slice(cookieName.length + 1) || '';
}

export function getUser(db, req) {
  const token = readCookie(req);
  if (!/^[a-f0-9]{64}$/.test(token)) return null;
  return db.prepare(`SELECT users.id, users.name, users.student_id AS studentId,
    users.faculty, users.email FROM sessions JOIN users ON users.id = sessions.user_id
    WHERE sessions.token_hash = ? AND sessions.expires_at > ?`).get(tokenHash(token), Date.now()) || null;
}

export function createSession(db, req, res, userId, secure) {
  const old = readCookie(req);
  if (/^[a-f0-9]{64}$/.test(old)) db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash(old));
  const token = randomBytes(32).toString('hex');
  const expiresAt = Date.now() + SESSION_DAYS * 86400000;
  db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)').run(tokenHash(token), userId, expiresAt);
  res.setHeader('Set-Cookie', `${cookieName}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_DAYS * 86400}${secure ? '; Secure' : ''}`);
}

export function clearSession(db, req, res, secure) {
  const old = readCookie(req);
  if (/^[a-f0-9]{64}$/.test(old)) db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash(old));
  res.setHeader('Set-Cookie', `${cookieName}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secure ? '; Secure' : ''}`);
}
