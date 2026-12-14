// Rutas del dueño para sus mascotas.
import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware.js';
import * as pets from '../services/petService.js';
import { toInt } from '../utils.js';

const router = Router();
router.use(requireAuth, requireRole('dueno'));

router.get('/', async (req, res) => res.json(await pets.listMine(req.user.id)));
router.post('/', async (req, res) => res.status(201).json(await pets.create(req.user.id, req.body)));
router.put('/:id', async (req, res) => res.json(await pets.update(req.user.id, toInt(req.params.id), req.body)));
router.delete('/:id', async (req, res) => {
  await pets.remove(req.user.id, toInt(req.params.id));
  res.status(204).end();
});

export default router;
