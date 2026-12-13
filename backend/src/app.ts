import express, { type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';
import type { Database } from './db/database.js';
import { AppError } from './errors.js';
import { authRoutes } from './routes/authRoutes.js';
import { eventRoutes } from './routes/eventRoutes.js';
import { createEventRepository } from './repositories/eventRepository.js';
import { createEventService } from './services/eventService.js';

// Builds the Express app around a given database, so tests can pass their own.
export function createApp(db: Database) {
  const app = express();
  app.use(cors());
  app.use(express.json());
  const events = createEventService(createEventRepository(db));

  app.use('/api/auth', authRoutes(db));
  app.use('/api/events', eventRoutes(events));

  // Express 5 forwards thrown errors here, so services can just throw AppError.
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof AppError) return res.status(err.status).json({ error: err.message });
    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
  });
  return app;
}
