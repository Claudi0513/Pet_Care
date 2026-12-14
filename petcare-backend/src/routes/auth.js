// Rutas de autenticación: solo traducen HTTP ↔ casos de uso.
import { Router } from 'express';
import { requireAuth } from '../middleware.js';
import * as auth from '../services/authService.js';

const router = Router();

router.post('/register', async (req, res) => res.status(201).json(await auth.register(req.body ?? {})));
router.post('/login', async (req, res) => res.json(await auth.login(req.body ?? {})));
router.get('/me', requireAuth, async (req, res) => res.json(await auth.profile(req.user.id)));

export default router;
