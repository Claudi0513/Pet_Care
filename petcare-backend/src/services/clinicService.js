// Casos de uso de la clínica sobre sus pacientes y su equipo de profesionales.
import { pool } from '../db.js';
import * as pets from '../repositories/petRepository.js';
import * as staff from '../repositories/staffRepository.js';
import { notFound, nowInBogota } from '../utils.js';
import { parsePatient } from '../validators/petValidator.js';
import { parseStaff } from '../validators/staffValidator.js';

const today = () => nowInBogota().date;

// ---------- pacientes ----------
export const listPatients = (providerId) => pets.listPatients(providerId, today());

export async function createPatient(providerId, body) {
  const { pet, owner } = parsePatient(body);
  const id = await pets.insertPatient(pool, providerId, owner, pet);
  return pets.findPatient(providerId, today(), id);
}

export async function updatePatient(providerId, id, body) {
  const { pet, owner } = parsePatient(body);
  if (!(await pets.updatePatient(id, providerId, owner, pet))) {
    throw notFound('Solo puede editar las fichas de pacientes registrados por su clínica');
  }
  return pets.findPatient(providerId, today(), id);
}

// ---------- equipo ----------
export const listStaff = (providerId) => staff.listWithStats(providerId, today());

export async function createStaff(providerId, body) {
  const id = await staff.insert(pool, providerId, parseStaff(body));
  return staff.findWithStats(id, today());
}

export async function updateStaff(providerId, id, body) {
  const data = parseStaff(body);
  if (!(await staff.update(id, providerId, data))) throw notFound('Profesional no encontrado');
  return staff.findWithStats(id, today());
}

export async function removeStaff(providerId, id) {
  if (!(await staff.remove(id, providerId))) throw notFound('Profesional no encontrado');
}
