import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { Database } from '../db/database.js';
import { badRequest, conflict, unauthorized } from '../errors.js';

export const JWT_SECRET = process.env.JWT_SECRET ?? 'dev-only-secret';

export interface PublicUser {
  id: number;
  name: string;
  email: string;
  role: 'user' | 'admin';
}

interface UserRow extends PublicUser {
  password_hash: string;
}

export function createAuthService(db: Database) {
  const findByEmail = (email: string) =>
    db.prepare('SELECT * FROM users WHERE email = ?').get(email) as UserRow | undefined;

  return {
    register(name: unknown, email: unknown, password: unknown) {
      if (typeof name !== 'string' || !name.trim() || typeof email !== 'string' || !email.trim() || typeof password !== 'string') {
        throw badRequest('Name, email and password are required');
      }
      if (password.length < 6) throw badRequest('Password must be at least 6 characters');
      const cleanEmail = email.trim().toLowerCase();
      if (findByEmail(cleanEmail)) throw conflict('This email is already registered');

      const hash = bcrypt.hashSync(password, 10);
      const result = db
        .prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)')
        .run(name.trim(), cleanEmail, hash);
      const user: PublicUser = { id: Number(result.lastInsertRowid), name: name.trim(), email: cleanEmail, role: 'user' };
      return { user, token: signToken(user) };
    },

    login(email: unknown, password: unknown) {
      if (typeof email !== 'string' || typeof password !== 'string') throw badRequest('Email and password are required');
      const row = findByEmail(email.trim().toLowerCase());
      if (!row || !bcrypt.compareSync(password, row.password_hash)) {
        throw unauthorized('Invalid email or password');
      }
      const user: PublicUser = { id: row.id, name: row.name, email: row.email, role: row.role };
      return { user, token: signToken(user) };
    },
  };
}

function signToken(user: PublicUser): string {
  return jwt.sign({ sub: user.id, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: '1d' });
}
