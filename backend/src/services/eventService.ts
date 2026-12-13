import { badRequest, conflict, notFound } from '../errors.js';
import { CATEGORIES, type Event, type EventFilters, type NewEvent, createEventRepository } from '../repositories/eventRepository.js';

type Repo = ReturnType<typeof createEventRepository>;

export function createEventService(repo: Repo, now: () => Date = () => new Date()) {
  const getOrThrow = (id: number) => {
    const event = repo.findById(id);
    if (!event) throw notFound('Event not found');
    return event;
  };

  const ensureCodeIsFree = (code: string, ownId?: number) => {
    const existing = repo.findByCode(code);
    if (existing && existing.id !== ownId) throw conflict(`An event with event code ${code} already exists`);
  };

  return {
    getOrThrow,

    create(input: unknown): Event {
      const event = validateEvent(input);
      ensureCodeIsFree(event.code);
      return repo.insert(event);
    },

    update(id: number, changes: unknown): Event {
      const current = getOrThrow(id);
      const { id: _ignored, ...rest } = { ...current, ...(changes as object) } as Event;
      const updated = { ...validateEvent(rest), id };
      ensureCodeIsFree(updated.code, id);
      return repo.update(updated);
    },

    remove(id: number) {
      getOrThrow(id);
      repo.delete(id);
    },

    listUpcoming(filters: EventFilters = {}) {
      return repo.findUpcoming(now().toISOString(), filters);
    },
  };
}

// Checks every field and returns a clean event, or throws a 400 with the first problem found.
export function validateEvent(input: unknown): NewEvent {
  const e = (input ?? {}) as Record<string, unknown>;
  const text = (key: string) => {
    const v = e[key];
    if (typeof v !== 'string' || !v.trim()) throw badRequest(`${key} is required`);
    return v.trim();
  };

  const category = text('category').toLowerCase();
  if (!(CATEGORIES as readonly string[]).includes(category)) {
    throw badRequest(`category must be one of: ${CATEGORIES.join(', ')}`);
  }
  const startsAt = new Date(text('startsAt'));
  if (Number.isNaN(startsAt.getTime())) throw badRequest('startsAt must be a valid date and time');

  const price = Number(e.price);
  if (!Number.isFinite(price) || price < 0) throw badRequest('price must be zero or more');
  const seats = Number(e.seatsAvailable);
  if (!Number.isInteger(seats) || seats < 0) throw badRequest('seatsAvailable must be a whole number, zero or more');

  return {
    code: text('code').toUpperCase(),
    name: text('name'),
    venue: text('venue'),
    category: category as NewEvent['category'],
    startsAt: startsAt.toISOString(),
    price,
    seatsAvailable: seats,
  };
}
