import request from 'supertest';
import { createApp } from '../src/app.js';
import { createDatabase, type Database } from '../src/db/database.js';

// A fresh app with an in-memory database, plus helpers to get tokens.
export function setup() {
  const db: Database = createDatabase(':memory:');
  const app = createApp(db);

  async function tokenFor(email: string, role: 'user' | 'admin' = 'user') {
    await request(app).post('/api/auth/register').send({ name: email.split('@')[0], email, password: 'secret123' });
    if (role === 'admin') db.prepare("UPDATE users SET role = 'admin' WHERE email = ?").run(email);
    const res = await request(app).post('/api/auth/login').send({ email, password: 'secret123' });
    return res.body.token as string;
  }

  return { app, db, tokenFor };
}

export const inDays = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString();

export const sampleEvent = (overrides: Record<string, unknown> = {}) => ({
  code: 'ROCK-01',
  name: 'Rock Night',
  venue: 'Hitex Hyderabad',
  category: 'concert',
  startsAt: inDays(10),
  price: 500,
  seatsAvailable: 100,
  ...overrides,
});
