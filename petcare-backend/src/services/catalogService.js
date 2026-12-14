// Casos de uso públicos: búsqueda de proveedores, perfil y horas libres.
import { pool } from '../db.js';
import * as availability from '../repositories/availabilityRepository.js';
import * as providers from '../repositories/providerRepository.js';
import * as services from '../repositories/serviceRepository.js';
import { computeSlots } from '../slots.js';
import { CATEGORIES, LOCALITIES, SPECIES, notFound } from '../utils.js';
import { parseSearchFilters, parseSlotsQuery } from '../validators/catalogValidator.js';

export const meta = () => ({ categories: CATEGORIES, species: SPECIES, localities: LOCALITIES });

export const search = (query) => providers.search(parseSearchFilters(query));

export async function detail(id) {
  const provider = await providers.findPublic(id);
  if (!provider) throw notFound('Proveedor no encontrado');
  const [serviceList, schedule] = await Promise.all([
    services.listActivePublic(id),
    availability.listByProvider(id),
  ]);
  return { ...provider, services: serviceList, availability: schedule };
}

export async function slots(providerId, query) {
  const { date, serviceId } = parseSlotsQuery(query);
  const duration = await services.findActiveDuration(serviceId, providerId);
  if (!duration) throw notFound('Servicio no encontrado');
  return { date, slots: await computeSlots(pool, providerId, duration, date) };
}
