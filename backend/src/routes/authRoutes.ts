import { Router } from 'express';
import type { Database } from '../db/database.js';
import { createAuthService } from '../services/authService.js';

export function authRoutes(db: Database): Router {
  const router = Router();
  const auth = createAuthService(db);

  router.post('/register', (req, res) => {
    const { name, email, password } = req.body;
    res.status(201).json(auth.register(name, email, password));
  });

  return router;
}
