import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { setup, sampleEvent, inDays } from './helpers.js';

describe('events API', () => {
  let ctx: ReturnType<typeof setup>;
  let admin: string;
  let user: string;

  beforeEach(async () => {
    ctx = setup();
    admin = await ctx.tokenFor('admin@example.com', 'admin');
    user = await ctx.tokenFor('user@example.com');
  });

  const create = (token: string, body = sampleEvent()) =>
    request(ctx.app).post('/api/events').set('Authorization', `Bearer ${token}`).send(body);

  describe('authentication', () => {
    it('rejects requests without a token', async () => {
      const res = await request(ctx.app).get('/api/events');
      expect(res.status).toBe(401);
    });

    it('rejects an invalid token', async () => {
      const res = await request(ctx.app).get('/api/events').set('Authorization', 'Bearer not-a-token');
      expect(res.status).toBe(401);
    });
  });

  describe('POST /api/events', () => {
    it('lets an admin add an event', async () => {
      const res = await create(admin);
      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({ code: 'ROCK-01', name: 'Rock Night', price: 500, seatsAvailable: 100 });
      expect(res.body.id).toEqual(expect.any(Number));
    });

    it('does not let a normal user add an event', async () => {
      const res = await create(user);
      expect(res.status).toBe(403);
    });

    it('rejects a duplicate event code', async () => {
      await create(admin);
      const res = await create(admin, sampleEvent({ name: 'Another' }));
      expect(res.status).toBe(409);
      expect(res.body.error).toMatch(/event code/i);
    });

    it('rejects invalid fields', async () => {
      const res = await create(admin, sampleEvent({ category: 'party', price: -5 }));
      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/events', () => {
    it('lists only upcoming events, soonest first', async () => {
      await create(admin, sampleEvent({ code: 'LATER', startsAt: inDays(20) }));
      await create(admin, sampleEvent({ code: 'SOON', startsAt: inDays(2) }));
      await create(admin, sampleEvent({ code: 'PAST', startsAt: inDays(1) }));
      ctx.db.prepare("UPDATE events SET starts_at = ? WHERE code = 'PAST'").run(inDays(-1));

      const res = await request(ctx.app).get('/api/events').set('Authorization', `Bearer ${user}`);
      expect(res.status).toBe(200);
      expect(res.body.map((e: { code: string }) => e.code)).toEqual(['SOON', 'LATER']);
    });
  });

  describe('GET /api/events/search', () => {
    beforeEach(async () => {
      await create(admin, sampleEvent({ code: 'A', name: 'Rock Night', venue: 'Hitex', category: 'concert', price: 500, startsAt: inDays(5) }));
      await create(admin, sampleEvent({ code: 'B', name: 'Tech Summit', venue: 'HICC', category: 'conference', price: 2000, startsAt: inDays(15) }));
      await create(admin, sampleEvent({ code: 'C', name: 'IPL Final', venue: 'Uppal Stadium', category: 'sports', price: 1500, startsAt: inDays(30) }));
    });

    const search = (query: string) =>
      request(ctx.app).get(`/api/events/search?${query}`).set('Authorization', `Bearer ${user}`);
    const codes = (res: request.Response) => res.body.map((e: { code: string }) => e.code);

    it('searches by part of the name, ignoring case', async () => {
      expect(codes(await search('name=rock'))).toEqual(['A']);
    });

    it('searches by venue', async () => {
      expect(codes(await search('venue=uppal'))).toEqual(['C']);
    });

    it('searches by category', async () => {
      expect(codes(await search('category=conference'))).toEqual(['B']);
    });

    it('searches by price range', async () => {
      expect(codes(await search('minPrice=1000&maxPrice=1800'))).toEqual(['C']);
    });

    it('searches by date range', async () => {
      expect(codes(await search(`from=${encodeURIComponent(inDays(10))}&to=${encodeURIComponent(inDays(20))}`))).toEqual(['B']);
    });

    it('combines filters', async () => {
      expect(codes(await search('maxPrice=1800&category=sports'))).toEqual(['C']);
    });
  });

  describe('PUT /api/events/:id', () => {
    it('lets an admin update an event', async () => {
      const { body } = await create(admin);
      const res = await request(ctx.app)
        .put(`/api/events/${body.id}`)
        .set('Authorization', `Bearer ${admin}`)
        .send({ name: 'Rock Night 2', price: 750 });
      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({ name: 'Rock Night 2', price: 750, code: 'ROCK-01' });
    });

    it('rejects changing the code to one that already exists', async () => {
      await create(admin, sampleEvent({ code: 'TAKEN' }));
      const { body } = await create(admin, sampleEvent({ code: 'MINE' }));
      const res = await request(ctx.app)
        .put(`/api/events/${body.id}`)
        .set('Authorization', `Bearer ${admin}`)
        .send({ code: 'TAKEN' });
      expect(res.status).toBe(409);
    });

    it('returns 404 for a missing event', async () => {
      const res = await request(ctx.app).put('/api/events/999').set('Authorization', `Bearer ${admin}`).send({ name: 'x' });
      expect(res.status).toBe(404);
    });

    it('does not let a normal user update', async () => {
      const { body } = await create(admin);
      const res = await request(ctx.app).put(`/api/events/${body.id}`).set('Authorization', `Bearer ${user}`).send({ name: 'x' });
      expect(res.status).toBe(403);
    });
  });

  describe('DELETE /api/events/:id', () => {
    it('lets an admin delete an event', async () => {
      const { body } = await create(admin);
      const res = await request(ctx.app).delete(`/api/events/${body.id}`).set('Authorization', `Bearer ${admin}`);
      expect(res.status).toBe(204);
      const list = await request(ctx.app).get('/api/events').set('Authorization', `Bearer ${admin}`);
      expect(list.body).toHaveLength(0);
    });

    it('does not let a normal user delete', async () => {
      const { body } = await create(admin);
      const res = await request(ctx.app).delete(`/api/events/${body.id}`).set('Authorization', `Bearer ${user}`);
      expect(res.status).toBe(403);
    });
  });
});

describe('ids in the URL', () => {
  it('returns 400 when the id is not a number', async () => {
    const ctx = setup();
    const admin = await ctx.tokenFor('admin@example.com', 'admin');
    const res = await request(ctx.app).put('/api/events/abc').set('Authorization', `Bearer ${admin}`).send({ name: 'x' });
    expect(res.status).toBe(400);
  });
});
