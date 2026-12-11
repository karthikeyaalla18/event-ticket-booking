import express from 'express';
import cors from 'cors';
import type { Database } from './db/database.js';
import { authRoutes } from './routes/authRoutes.js';

// Builds the Express app around a given database, so tests can pass their own.
export function createApp(db: Database) {
  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use('/api/auth', authRoutes(db));
  return app;
}
