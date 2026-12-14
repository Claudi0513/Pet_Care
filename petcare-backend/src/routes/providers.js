// Rutas públicas del catálogo de proveedores.
import { Router } from 'express';
import * as catalog from '../services/catalogService.js';
import { toInt } from '../utils.js';

const router = Router();

router.get('/meta', (_req, res) => res.json(catalog.meta()));
router.get('/', async (req, res) => res.json(await catalog.search(req.query)));
router.get('/:id', async (req, res) => res.json(await catalog.detail(toInt(req.params.id))));
router.get('/:id/slots', async (req, res) => res.json(await catalog.slots(toInt(req.params.id), req.query)));

export default router;
