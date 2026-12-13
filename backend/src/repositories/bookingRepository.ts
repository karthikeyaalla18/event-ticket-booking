import type { Database } from '../db/database.js';

export type BookingStatus = 'confirmed' | 'cancelled';

export interface Booking {
  id: number;
  userId: number;
  eventId: number;
  tickets: number;
  totalPrice: number;
  bookedAt: string;
  status: BookingStatus;
}

interface BookingRow {
  id: number;
  user_id: number;
  event_id: number;
  tickets: number;
  total_price: number;
  booked_at: string;
  status: BookingStatus;
}

const toBooking = (r: BookingRow): Booking => ({
  id: r.id,
  userId: r.user_id,
  eventId: r.event_id,
  tickets: r.tickets,
  totalPrice: r.total_price,
  bookedAt: r.booked_at,
  status: r.status,
});

export function createBookingRepository(db: Database) {
  return {
    insert(b: Omit<Booking, 'id'>): Booking {
      const r = db
        .prepare('INSERT INTO bookings (user_id, event_id, tickets, total_price, booked_at, status) VALUES (?, ?, ?, ?, ?, ?)')
        .run(b.userId, b.eventId, b.tickets, b.totalPrice, b.bookedAt, b.status);
      return { ...b, id: Number(r.lastInsertRowid) };
    },

    findById(id: number): Booking | undefined {
      const row = db.prepare('SELECT * FROM bookings WHERE id = ?').get(id) as BookingRow | undefined;
      return row && toBooking(row);
    },

    findByUser(userId: number): Booking[] {
      const rows = db.prepare('SELECT * FROM bookings WHERE user_id = ? ORDER BY booked_at DESC, id DESC').all(userId) as unknown as BookingRow[];
      return rows.map(toBooking);
    },

    setStatus(id: number, status: BookingStatus) {
      db.prepare('UPDATE bookings SET status = ? WHERE id = ?').run(status, id);
    },
  };
}
