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

describe('auth validation and login', () => {
  let app: ReturnType<typeof createApp>;
  const ravi = { name: 'Ravi', email: 'ravi@example.com', password: 'secret123' };

  beforeEach(async () => {
    app = createApp(createDatabase(':memory:'));
  });

  it('rejects registering the same email twice', async () => {
    await request(app).post('/api/auth/register').send(ravi);
    const res = await request(app).post('/api/auth/register').send(ravi);
    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/already registered/i);
  });

  it('rejects registration with missing fields', async () => {
    const res = await request(app).post('/api/auth/register').send({ email: 'x@example.com' });
    expect(res.status).toBe(400);
    expect(res.body.error).toEqual(expect.any(String));
  });

  it('rejects a password shorter than 6 characters', async () => {
    const res = await request(app).post('/api/auth/register').send({ ...ravi, password: '123' });
    expect(res.status).toBe(400);
  });

  it('logs in with the right password', async () => {
    await request(app).post('/api/auth/register').send(ravi);
    const res = await request(app).post('/api/auth/login').send({ email: ravi.email, password: ravi.password });
    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user.email).toBe(ravi.email);
  });

  it('rejects a wrong password', async () => {
    await request(app).post('/api/auth/register').send(ravi);
    const res = await request(app).post('/api/auth/login').send({ email: ravi.email, password: 'wrongpass' });
    expect(res.status).toBe(401);
  });

  it('rejects an unknown email', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'nobody@example.com', password: 'whatever' });
    expect(res.status).toBe(401);
  });
});
