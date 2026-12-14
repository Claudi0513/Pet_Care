// Rutas del proveedor para administrar su negocio.
import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware.js';
import * as business from '../services/businessService.js';
import { toInt } from '../utils.js';

const router = Router();
router.use(requireAuth, requireRole('proveedor'));

const provider = (req) => req.user.provider_id;
const id = (req) => toInt(req.params.id);

router.get('/provider', async (req, res) => res.json(await business.getProfile(provider(req))));
router.put('/provider', async (req, res) => res.json(await business.updateProfile(provider(req), req.body)));

router.get('/services', async (req, res) => res.json(await business.listServices(provider(req))));
router.post('/services', async (req, res) => res.status(201).json(await business.createService(provider(req), req.body)));
router.put('/services/:id', async (req, res) => res.json(await business.updateService(provider(req), id(req), req.body)));
router.delete('/services/:id', async (req, res) => res.json(await business.removeService(provider(req), id(req))));

router.get('/availability', async (req, res) => res.json(await business.getAvailability(provider(req))));
router.put('/availability', async (req, res) => res.json(await business.replaceAvailability(provider(req), req.body)));

export default router;
