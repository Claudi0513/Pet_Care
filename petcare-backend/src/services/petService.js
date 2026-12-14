// Casos de uso del dueño sobre sus mascotas.
import * as pets from '../repositories/petRepository.js';
import { HttpError, notFound } from '../utils.js';
import { parsePet } from '../validators/petValidator.js';

export const listMine = (ownerId) => pets.listByOwner(ownerId);

export const create = (ownerId, body) => pets.insertForOwner(ownerId, parsePet(body));

export async function update(ownerId, id, body) {
  const pet = await pets.updateForOwner(id, ownerId, parsePet(body));
  if (!pet) throw notFound('Mascota no encontrada');
  return pet;
}

// Regla de negocio: no se borra una mascota con historial ni con citas vigentes.
export async function remove(ownerId, id) {
  if (await pets.hasAttendedBookings(id, ownerId)) {
    throw new HttpError(409, 'La mascota tiene historial de atenciones y no se puede eliminar');
  }
  if (await pets.hasActiveBookings(id, ownerId)) {
    throw new HttpError(409, 'La mascota tiene citas pendientes o confirmadas. Cancélelas primero');
  }
  if (!(await pets.removeForOwner(id, ownerId))) throw notFound('Mascota no encontrada');
}
