import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { Database } from '../db/database.js';

const JWT_SECRET = process.env.JWT_SECRET ?? 'dev-only-secret';

export interface PublicUser {
  id: number;
  name: string;
  email: string;
  role: 'user' | 'admin';
}

export function createAuthService(db: Database) {
  return {
    register(name: string, email: string, password: string) {
      const hash = bcrypt.hashSync(password, 10);
      const result = db
        .prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)')
        .run(name, email, hash);
      const user: PublicUser = { id: Number(result.lastInsertRowid), name, email, role: 'user' };
      return { user, token: signToken(user) };
    },
  };
}

function signToken(user: PublicUser): string {
  return jwt.sign({ sub: user.id, role: user.role }, JWT_SECRET, { expiresIn: '1d' });
}
