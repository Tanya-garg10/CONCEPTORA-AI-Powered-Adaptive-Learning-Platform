import crypto from 'crypto';
import type { Request, Response, NextFunction } from 'express';

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  salt: string;
  createdAt: string;
}

export interface SessionRecord {
  token: string;
  userId: string;
  name: string;
  email: string;
  expiresAt: number;
}

const SESSION_COOKIE = 'conceptora_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const usersByEmail = new Map<string, StoredUser>();
const usersById = new Map<string, StoredUser>();
const activeSessions = new Map<string, SessionRecord>();

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function signToken(rawToken: string): string {
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(rawToken).digest('hex');
  return `${rawToken}.${sig}`;
}

function verifySignedToken(signedToken: string): string | null {
  const dotIdx = signedToken.lastIndexOf('.');
  if (dotIdx <= 0) return null;
  const rawToken = signedToken.slice(0, dotIdx);
  const sig = signedToken.slice(dotIdx + 1);
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(rawToken).digest('hex');
  const sigBuf = Buffer.from(sig, 'hex');
  const expBuf = Buffer.from(expectedSig, 'hex');
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  return rawToken;
}

export function registerLocalUser(name: string, email: string, password: string) {
  const normalizedEmail = email.trim().toLowerCase();
  const cleanName = name.trim();

  if (!cleanName || cleanName.length < 2) {
    return { ok: false as const, status: 400, error: 'Please enter your name (at least 2 characters).' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return { ok: false as const, status: 400, error: 'Please enter a valid email address.' };
  }
  if (!password || password.length < 6) {
    return { ok: false as const, status: 400, error: 'Password must be at least 6 characters long.' };
  }
  if (usersByEmail.has(normalizedEmail)) {
    return { ok: false as const, status: 409, error: 'An account with this email already exists in this session server.' };
  }

  const id = `user_${crypto.randomUUID()}`;
  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = hashPassword(password, salt);

  const user: StoredUser = {
    id,
    name: cleanName,
    email: normalizedEmail,
    passwordHash,
    salt,
    createdAt: new Date().toISOString(),
  };

  usersByEmail.set(normalizedEmail, user);
  usersById.set(id, user);

  const session = createSessionForUser(user);
  return {
    ok: true as const,
    user: { id: user.id, name: user.name, email: user.email, isGuest: false },
    signedToken: signToken(session.token),
  };
}

export function loginLocalUser(email: string, password: string) {
  const normalizedEmail = email.trim().toLowerCase();
  const user = usersByEmail.get(normalizedEmail);
  if (!user) {
    return { ok: false as const, status: 401, error: 'Invalid email or password.' };
  }

  const candidateHash = hashPassword(password, user.salt);
  const a = Buffer.from(candidateHash, 'hex');
  const b = Buffer.from(user.passwordHash, 'hex');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { ok: false as const, status: 401, error: 'Invalid email or password.' };
  }

  const session = createSessionForUser(user);
  return {
    ok: true as const,
    user: { id: user.id, name: user.name, email: user.email, isGuest: false },
    signedToken: signToken(session.token),
  };
}

function createSessionForUser(user: StoredUser): SessionRecord {
  const token = crypto.randomBytes(32).toString('hex');
  const record: SessionRecord = {
    token,
    userId: user.id,
    name: user.name,
    email: user.email,
    expiresAt: Date.now() + SESSION_TTL_MS,
  };
  activeSessions.set(token, record);
  return record;
}

function parseCookies(req: Request): Record<string, string> {
  const header = req.headers.cookie;
  if (!header) return {};
  const result: Record<string, string> = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx > -1) {
      const k = part.slice(0, idx).trim();
      const v = decodeURIComponent(part.slice(idx + 1).trim());
      result[k] = v;
    }
  }
  return result;
}

export function getAuthenticatedUserFromRequest(req: Request) {
  const authHeader = req.headers.authorization;
  let signedToken: string | undefined;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    signedToken = authHeader.slice(7).trim();
  } else {
    const cookies = parseCookies(req);
    signedToken = cookies[SESSION_COOKIE];
  }

  if (!signedToken) return null;
  const rawToken = verifySignedToken(signedToken);
  if (!rawToken) return null;

  const session = activeSessions.get(rawToken);
  if (!session || session.expiresAt < Date.now()) {
    if (session) activeSessions.delete(rawToken);
    return null;
  }

  return {
    id: session.userId,
    name: session.name,
    email: session.email,
    isGuest: false,
    rawToken,
  };
}

export function revokeSessionFromRequest(req: Request) {
  const found = getAuthenticatedUserFromRequest(req);
  if (found) {
    activeSessions.delete(found.rawToken);
  }
}

export function setSessionCookie(req: Request, res: Response, signedToken: string) {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  const parts = [
    `${SESSION_COOKIE}=${encodeURIComponent(signedToken)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`,
  ];
  if (isHttps) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function clearSessionCookie(req: Request, res: Response) {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  const parts = [`${SESSION_COOKIE}=`, 'Path=/', 'HttpOnly', 'Max-Age=0'];
  if (isHttps) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function verifySameOriginForCookieMutation(req: Request, res: Response, next: NextFunction) {
  const origin = req.headers.origin;
  const requestedWith = req.headers['x-requested-with'];
  if (requestedWith === 'conceptora-spa') {
    return next();
  }
  if (!origin) {
    return next();
  }
  const forwardedHost = req.headers['x-forwarded-host'] || req.headers.host;
  try {
    const originHost = new URL(origin).host;
    if (forwardedHost && originHost === forwardedHost) {
      return next();
    }
  } catch {
    // ignore invalid origin
  }
  return res.status(403).json({ error: 'Cross-origin mutation blocked.' });
}
