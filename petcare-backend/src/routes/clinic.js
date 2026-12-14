// Rutas de la clínica: pacientes, equipo, citas creadas en mostrador y urgencias.
import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware.js';
import * as bookings from '../services/bookingService.js';
import * as clinic from '../services/clinicService.js';
import { toInt } from '../utils.js';

const router = Router();
router.use(requireAuth, requireRole('proveedor'));

const provider = (req) => req.user.provider_id;
const id = (req) => toInt(req.params.id);

router.get('/pets', async (req, res) => res.json(await clinic.listPatients(provider(req))));
router.post('/pets', async (req, res) => res.status(201).json(await clinic.createPatient(provider(req), req.body)));
router.put('/pets/:id', async (req, res) => res.json(await clinic.updatePatient(provider(req), id(req), req.body)));

router.get('/staff', async (req, res) => res.json(await clinic.listStaff(provider(req))));
router.post('/staff', async (req, res) => res.status(201).json(await clinic.createStaff(provider(req), req.body)));
router.put('/staff/:id', async (req, res) => res.json(await clinic.updateStaff(provider(req), id(req), req.body)));
router.delete('/staff/:id', async (req, res) => {
  await clinic.removeStaff(provider(req), id(req));
  res.status(204).end();
});

router.post('/bookings', async (req, res) => res.status(201).json(await bookings.createByClinic(provider(req), req.body)));
router.post('/urgent', async (req, res) => res.status(201).json(await bookings.createUrgent(provider(req), req.body)));

export default router;
