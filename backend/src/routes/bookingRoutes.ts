import { Router } from 'express';
import { parseId } from './params.js';
import type { createBookingService } from '../services/bookingService.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

type BookingService = ReturnType<typeof createBookingService>;

// Routes under /api/events/:id that deal with seats and bookings.
export function eventBookingRoutes(service: BookingService): Router {
  const router = Router();
  router.use(requireAuth);

  router.post('/:id/book', (req, res) => {
    res.status(201).json(service.book(req.user!.id, parseId(req.params.id), req.body?.tickets));
  });

  router.post('/:id/add-seats', requireAdmin, (req, res) => {
    res.json(service.addSeats(parseId(req.params.id), req.body?.seats));
  });

  return router;
}

// Routes under /api/bookings.
export function bookingRoutes(service: BookingService): Router {
  const router = Router();
  router.use(requireAuth);

  router.get('/me', (req, res) => {
    res.json(service.listForUser(req.user!.id));
  });

  router.post('/:id/cancel', (req, res) => {
    res.json(service.cancel(req.user!.id, parseId(req.params.id)));
  });

  return router;
}
