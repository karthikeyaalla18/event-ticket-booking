import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../services/authService.js';
import { forbidden, unauthorized } from '../errors.js';

export interface AuthUser {
  id: number;
  role: 'user' | 'admin';
}

declare module 'express-serve-static-core' {
  interface Request {
    user?: AuthUser;
  }
}

// Reads the "Authorization: Bearer <token>" header and puts the user on req.user.
export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw unauthorized('Please log in first');
  try {
    const payload = jwt.verify(token, JWT_SECRET) as unknown as { sub: number; role: AuthUser['role'] };
    req.user = { id: Number(payload.sub), role: payload.role };
    next();
  } catch {
    throw unauthorized('Your session is invalid or has expired');
  }
}

export function requireAdmin(req: Request, _res: Response, next: NextFunction) {
  if (req.user?.role !== 'admin') throw forbidden('Only admins can do this');
  next();
}
