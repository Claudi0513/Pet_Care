// Rutas de citas compartidas por dueños y proveedores.
import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware.js';
import * as bookings from '../services/bookingService.js';
import { toInt } from '../utils.js';

const router = Router();
router.use(requireAuth);

router.get('/', async (req, res) => res.json(await bookings.list(req.user, req.query)));
router.post('/', requireRole('dueno'), async (req, res) => {
  res.status(201).json(await bookings.createByOwner(req.user, req.body));
});
router.patch('/:id/status', async (req, res) => {
  res.json(await bookings.changeStatus(req.user, toInt(req.params.id), req.body));
});

export default router;
