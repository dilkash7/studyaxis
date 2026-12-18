import jwt from 'jsonwebtoken';
import { NextRequest } from 'next/server';

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is not configured');
  }
  return secret;
}

export function signToken(payload: object, expiresIn: string = '7d') {
  return jwt.sign(payload, getJwtSecret(), { expiresIn } as any);
}

export function verifyToken(token: string) {
  try {
    return jwt.verify(token, getJwtSecret()) as any;
  } catch {
    return null;
  }
}

export function getTokenFromRequest(req: NextRequest) {
  const auth = req.headers.get('authorization');
  if (auth && auth.startsWith('Bearer ')) return auth.slice(7);
  const tokenCookie = req.cookies.get('token')?.value;
  if (tokenCookie) return tokenCookie;
  return req.cookies.get('studentToken')?.value || null;
}

export function requireAuth(req: NextRequest) {
  const token = getTokenFromRequest(req);
  if (!token) return null;
  return verifyToken(token);
}

/**
 * Requires a valid JWT whose payload role is 'student'.
 * Admin tokens are rejected so student endpoints cannot be reached
 * with an admin session and vice versa.
 */
export function requireStudent(req: NextRequest) {
  const payload = requireAuth(req);
  if (!payload || payload.role !== 'student') return null;
  return payload;
}
