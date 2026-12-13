import type { Database } from '../db/database.js';

export const CATEGORIES = ['concert', 'conference', 'sports', 'theatre'] as const;
export type Category = (typeof CATEGORIES)[number];

export interface Event {
  id: number;
  code: string;
  name: string;
  venue: string;
  category: Category;
  startsAt: string;
  price: number;
  seatsAvailable: number;
}

export type NewEvent = Omit<Event, 'id'>;

export interface EventFilters {
  name?: string;
  venue?: string;
  category?: string;
  from?: string;
  to?: string;
  minPrice?: number;
  maxPrice?: number;
}

interface EventRow {
  id: number;
  code: string;
  name: string;
  venue: string;
  category: Category;
  starts_at: string;
  price: number;
  seats_available: number;
}

const toEvent = (r: EventRow): Event => ({
  id: r.id,
  code: r.code,
  name: r.name,
  venue: r.venue,
  category: r.category,
  startsAt: r.starts_at,
  price: r.price,
  seatsAvailable: r.seats_available,
});

// All SQL for events lives here, so the service only deals with plain objects.
export function createEventRepository(db: Database) {
  return {
    insert(e: NewEvent): Event {
      const r = db
        .prepare('INSERT INTO events (code, name, venue, category, starts_at, price, seats_available) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .run(e.code, e.name, e.venue, e.category, e.startsAt, e.price, e.seatsAvailable);
      return { ...e, id: Number(r.lastInsertRowid) };
    },

    update(e: Event): Event {
      db.prepare('UPDATE events SET code=?, name=?, venue=?, category=?, starts_at=?, price=?, seats_available=? WHERE id=?')
        .run(e.code, e.name, e.venue, e.category, e.startsAt, e.price, e.seatsAvailable, e.id);
      return e;
    },

    delete(id: number) {
      db.prepare('DELETE FROM events WHERE id = ?').run(id);
    },

    findById(id: number): Event | undefined {
      const row = db.prepare('SELECT * FROM events WHERE id = ?').get(id) as EventRow | undefined;
      return row && toEvent(row);
    },

    findByCode(code: string): Event | undefined {
      const row = db.prepare('SELECT * FROM events WHERE code = ?').get(code) as EventRow | undefined;
      return row && toEvent(row);
    },

    findUpcoming(now: string, f: EventFilters = {}): Event[] {
      const where = ['starts_at > ?'];
      const params: (string | number)[] = [now];
      if (f.name) { where.push('name LIKE ?'); params.push(`%${f.name}%`); }
      if (f.venue) { where.push('venue LIKE ?'); params.push(`%${f.venue}%`); }
      if (f.category) { where.push('category = ?'); params.push(f.category); }
      if (f.from) { where.push('starts_at >= ?'); params.push(f.from); }
      if (f.to) { where.push('starts_at <= ?'); params.push(f.to); }
      if (f.minPrice !== undefined) { where.push('price >= ?'); params.push(f.minPrice); }
      if (f.maxPrice !== undefined) { where.push('price <= ?'); params.push(f.maxPrice); }
      const rows = db
        .prepare(`SELECT * FROM events WHERE ${where.join(' AND ')} ORDER BY starts_at`)
        .all(...params) as unknown as EventRow[];
      return rows.map(toEvent);
    },
  };
}
