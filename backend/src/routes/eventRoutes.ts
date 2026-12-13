import { Router } from 'express';
import { parseId } from './params.js';
import type { createEventService } from '../services/eventService.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import type { EventFilters } from '../repositories/eventRepository.js';

type EventService = ReturnType<typeof createEventService>;

const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : undefined);
const num = (v: unknown) => (str(v) !== undefined && Number.isFinite(Number(v)) ? Number(v) : undefined);
const date = (v: unknown) => (str(v) && !Number.isNaN(new Date(String(v)).getTime()) ? new Date(String(v)).toISOString() : undefined);

export function eventRoutes(events: EventService): Router {
  const router = Router();
  router.use(requireAuth);

  router.get('/', (_req, res) => {
    res.json(events.listUpcoming());
  });

  router.get('/search', (req, res) => {
    const q = req.query;
    const filters: EventFilters = {
      name: str(q.name),
      venue: str(q.venue),
      category: str(q.category)?.toLowerCase(),
      from: date(q.from),
      to: date(q.to),
      minPrice: num(q.minPrice),
      maxPrice: num(q.maxPrice),
    };
    res.json(events.listUpcoming(filters));
  });

  router.post('/', requireAdmin, (req, res) => {
    res.status(201).json(events.create(req.body));
  });

  router.put('/:id', requireAdmin, (req, res) => {
    res.json(events.update(parseId(req.params.id), req.body));
  });

  router.delete('/:id', requireAdmin, (req, res) => {
    events.remove(parseId(req.params.id));
    res.status(204).end();
  });

  return router;
}
