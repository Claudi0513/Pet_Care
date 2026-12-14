// Lectura de los filtros de la búsqueda pública de proveedores.
import { CATEGORIES, LOCALITIES, SPECIES, badRequest, isDate, str, toInt } from '../utils.js';

const oneOf = (list, v) => (list.includes(v) ? v : null);

export function parseSearchFilters(q = {}) {
  return {
    category: oneOf(CATEGORIES, q.category),
    species: oneOf(SPECIES, q.species),
    maxPrice: toInt(q.maxPrice) || null,
    weekday: q.weekday !== undefined && q.weekday !== '' ? toInt(q.weekday) : null,
    locality: oneOf(LOCALITIES, q.locality),
    q: str(q.q) || null,
  };
}

export function parseSlotsQuery(q = {}) {
  const date = str(q.date);
  if (!isDate(date)) throw badRequest('Fecha no válida');
  return { date, serviceId: toInt(q.serviceId) };
}
