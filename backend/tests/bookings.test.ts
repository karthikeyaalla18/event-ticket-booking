import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { setup, sampleEvent, inDays } from './helpers.js';

describe('bookings API', () => {
  let ctx: ReturnType<typeof setup>;
  let admin: string;
  let user: string;
  let other: string;
  let eventId: number;

  const auth = (token: string) => ({ Authorization: `Bearer ${token}` });
  const book = (token: string, id: number, tickets: unknown) =>
    request(ctx.app).post(`/api/events/${id}/book`).set(auth(token)).send({ tickets });
  const seatsOf = (id: number) =>
    (ctx.db.prepare('SELECT seats_available AS s FROM events WHERE id = ?').get(id) as { s: number }).s;

  beforeEach(async () => {
    ctx = setup();
    admin = await ctx.tokenFor('admin@example.com', 'admin');
    user = await ctx.tokenFor('user@example.com');
    other = await ctx.tokenFor('other@example.com');
    const res = await request(ctx.app).post('/api/events').set(auth(admin)).send(sampleEvent({ price: 500, seatsAvailable: 10 }));
    eventId = res.body.id;
  });

  describe('POST /api/events/:id/book', () => {
    it('books tickets, reduces seats and stores the total price', async () => {
      const res = await book(user, eventId, 3);
      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({ eventId, tickets: 3, totalPrice: 1500, status: 'confirmed' });
      expect(res.body.bookedAt).toEqual(expect.any(String));
      expect(seatsOf(eventId)).toBe(7);
    });

    it.each([0, -2, 1.5, 'two', null])('rejects an invalid ticket count (%s) and keeps seats the same', async (tickets) => {
      const res = await book(user, eventId, tickets);
      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/ticket/i);
      expect(seatsOf(eventId)).toBe(10);
    });

    it('rejects more tickets than seats available', async () => {
      const res = await book(user, eventId, 11);
      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/seats/i);
      expect(seatsOf(eventId)).toBe(10);
    });

    it('allows booking exactly the remaining seats, then rejects more', async () => {
      expect((await book(user, eventId, 10)).status).toBe(201);
      expect((await book(other, eventId, 1)).status).toBe(400);
    });

    it('rejects booking an event that has already started', async () => {
      ctx.db.prepare('UPDATE events SET starts_at = ? WHERE id = ?').run(inDays(-1), eventId);
      const res = await book(user, eventId, 1);
      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/already started|passed/i);
      expect(seatsOf(eventId)).toBe(10);
    });

    it('returns 404 for a missing event', async () => {
      expect((await book(user, 999, 1)).status).toBe(404);
    });

    it('keeps the price paid even if the ticket price changes later', async () => {
      const { body } = await book(user, eventId, 2);
      await request(ctx.app).put(`/api/events/${eventId}`).set(auth(admin)).send({ price: 900 });
      const mine = await request(ctx.app).get('/api/bookings/me').set(auth(user));
      expect(mine.body[0]).toMatchObject({ id: body.id, totalPrice: 1000 });
    });

    it('needs a token', async () => {
      const res = await request(ctx.app).post(`/api/events/${eventId}/book`).send({ tickets: 1 });
      expect(res.status).toBe(401);
    });
  });

  describe('POST /api/events/:id/add-seats', () => {
    it('lets an admin add seats', async () => {
      const res = await request(ctx.app).post(`/api/events/${eventId}/add-seats`).set(auth(admin)).send({ seats: 50 });
      expect(res.status).toBe(200);
      expect(res.body.seatsAvailable).toBe(60);
    });

    it('rejects a seat count that is not a positive whole number', async () => {
      const res = await request(ctx.app).post(`/api/events/${eventId}/add-seats`).set(auth(admin)).send({ seats: 0 });
      expect(res.status).toBe(400);
      expect(seatsOf(eventId)).toBe(10);
    });

    it('does not let a normal user add seats', async () => {
      const res = await request(ctx.app).post(`/api/events/${eventId}/add-seats`).set(auth(user)).send({ seats: 5 });
      expect(res.status).toBe(403);
    });
  });

  describe('GET /api/bookings/me', () => {
    it('shows only the logged-in user\'s bookings with event details', async () => {
      await book(user, eventId, 2);
      await book(other, eventId, 1);
      const res = await request(ctx.app).get('/api/bookings/me').set(auth(user));
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0]).toMatchObject({ tickets: 2, event: { id: eventId, name: 'Rock Night' } });
    });
  });

  describe('POST /api/bookings/:id/cancel', () => {
    it('cancels the booking and gives the seats back', async () => {
      const { body } = await book(user, eventId, 4);
      const res = await request(ctx.app).post(`/api/bookings/${body.id}/cancel`).set(auth(user));
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('cancelled');
      expect(seatsOf(eventId)).toBe(10);
    });

    it('does not let another user cancel it', async () => {
      const { body } = await book(user, eventId, 4);
      const res = await request(ctx.app).post(`/api/bookings/${body.id}/cancel`).set(auth(other));
      expect(res.status).toBe(403);
      expect(seatsOf(eventId)).toBe(6);
    });

    it('cannot cancel the same booking twice', async () => {
      const { body } = await book(user, eventId, 4);
      await request(ctx.app).post(`/api/bookings/${body.id}/cancel`).set(auth(user));
      const res = await request(ctx.app).post(`/api/bookings/${body.id}/cancel`).set(auth(user));
      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/already cancelled/i);
      expect(seatsOf(eventId)).toBe(10);
    });

    it('cannot cancel after the event has started', async () => {
      const { body } = await book(user, eventId, 4);
      ctx.db.prepare('UPDATE events SET starts_at = ? WHERE id = ?').run(inDays(-1), eventId);
      const res = await request(ctx.app).post(`/api/bookings/${body.id}/cancel`).set(auth(user));
      expect(res.status).toBe(400);
      expect(seatsOf(eventId)).toBe(6);
    });

    it('returns 404 for a missing booking', async () => {
      const res = await request(ctx.app).post('/api/bookings/999/cancel').set(auth(user));
      expect(res.status).toBe(404);
    });
  });
});
