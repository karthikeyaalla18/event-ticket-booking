import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { createDatabase } from '../src/db/database.js';

describe('POST /api/auth/register', () => {
  let app: ReturnType<typeof createApp>;

  beforeEach(() => {
    app = createApp(createDatabase(':memory:'));
  });

  it('creates a new user and returns a token', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Ravi', email: 'ravi@example.com', password: 'secret123' });

    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toMatchObject({ name: 'Ravi', email: 'ravi@example.com', role: 'user' });
    expect(res.body.user.password).toBeUndefined();
  });
});
