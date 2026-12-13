import express, { type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';
import type { Database } from './db/database.js';
import { AppError } from './errors.js';
import { createEventRepository } from './repositories/eventRepository.js';
import { createBookingRepository } from './repositories/bookingRepository.js';
import { createEventService } from './services/eventService.js';
import { createBookingService } from './services/bookingService.js';
import { authRoutes } from './routes/authRoutes.js';
import { eventRoutes } from './routes/eventRoutes.js';
import { bookingRoutes, eventBookingRoutes } from './routes/bookingRoutes.js';

// Builds the Express app around a given database, so tests can pass their own.
export function createApp(db: Database) {
  const eventRepo = createEventRepository(db);
  const events = createEventService(eventRepo);
  const bookings = createBookingService(db, createBookingRepository(db), eventRepo);

  const app = express();
  app.use(cors());
  app.use(express.json());

  app.use('/api/auth', authRoutes(db));
  app.use('/api/events', eventBookingRoutes(bookings));
  app.use('/api/events', eventRoutes(events));
  app.use('/api/bookings', bookingRoutes(bookings));

  // Express 5 forwards thrown errors here, so services can just throw AppError.
  app.use((err: Error & { type?: string }, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof AppError) return res.status(err.status).json({ error: err.message });
    if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Request body is not valid JSON' });
    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
  });
  return app;
}
