// Casos de uso del proveedor sobre su negocio: perfil, servicios y horario de atención.
import { withTransaction } from '../db.js';
import * as availability from '../repositories/availabilityRepository.js';
import * as providers from '../repositories/providerRepository.js';
import * as services from '../repositories/serviceRepository.js';
import { notFound } from '../utils.js';
import { parseAvailability, parseProviderProfile, parseService } from '../validators/businessValidator.js';

export const getProfile = (providerId) => providers.findProfile(providerId);
export const updateProfile = (providerId, body) => providers.updateProfile(providerId, parseProviderProfile(body));

export const listServices = (providerId) => services.listByProvider(providerId);
export const createService = (providerId, body) => services.insert(providerId, parseService(body));

export async function updateService(providerId, id, body) {
  const service = await services.update(id, providerId, parseService(body));
  if (!service) throw notFound('Servicio no encontrado');
  return service;
}

// Un servicio con citas no se borra (dañaría el historial): se desactiva.
export async function removeService(providerId, id) {
  const used = await services.isUsed(id);
  const done = used ? await services.deactivate(id, providerId) : await services.remove(id, providerId);
  if (!done) throw notFound('Servicio no encontrado');
  return { deleted: !used, deactivated: used };
}

export const getAvailability = (providerId) => availability.listByProvider(providerId);

export async function replaceAvailability(providerId, body) {
  const blocks = parseAvailability(body);
  await withTransaction((db) => availability.replaceAll(db, providerId, blocks));
  return blocks.sort((a, b) => a.weekday - b.weekday || a.startTime.localeCompare(b.startTime));
}
