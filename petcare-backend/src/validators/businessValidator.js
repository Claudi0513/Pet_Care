// Validación de los datos que el proveedor administra: perfil del negocio, servicios y horario.
import { CATEGORIES, LOCALITIES, SPECIES, assertValid, badRequest, isTime, str, toInt, toMinutes } from '../utils.js';

export function parseProviderProfile(b = {}) {
  const d = {
    businessName: str(b.businessName),
    category: str(b.category),
    locality: str(b.locality),
    neighborhood: str(b.neighborhood),
    address: str(b.address) || null,
    description: str(b.description) || null,
  };
  assertValid({
    businessName: d.businessName.length < 3 && 'Escriba el nombre del negocio',
    category: !CATEGORIES.includes(d.category) && 'Seleccione una categoría',
    locality: !LOCALITIES.includes(d.locality) && 'Seleccione una localidad',
    neighborhood: d.neighborhood.length < 3 && 'Escriba el barrio',
  });
  return d;
}

const validDuration = (m) => Number.isInteger(m) && m >= 15 && m <= 600;

export function parseService(b = {}) {
  const s = {
    name: str(b.name),
    description: str(b.description) || null,
    price: Number(b.price),
    durationMin: Number(b.durationMin),
    species: Array.isArray(b.species) ? [...new Set(b.species.filter((x) => SPECIES.includes(x)))] : [],
    active: b.active !== false,
  };
  assertValid({
    name: s.name.length < 3 && 'Escriba el nombre del servicio',
    price: (!Number.isInteger(s.price) || s.price < 0) && 'Precio no válido (pesos, sin decimales)',
    durationMin: !validDuration(s.durationMin) && 'La duración debe estar entre 15 y 600 minutos',
    species: !s.species.length && 'Seleccione al menos una especie',
  });
  return s;
}

function blockProblem(b) {
  if (b.weekday === null || b.weekday < 0 || b.weekday > 6) return 'día no válido';
  if (!isTime(b.startTime) || !isTime(b.endTime)) return 'hora no válida';
  if (toMinutes(b.endTime) <= toMinutes(b.startTime)) return 'la hora final debe ser mayor que la inicial';
  return null;
}

const cross = (a, b) => a !== b && a.weekday === b.weekday &&
  toMinutes(a.startTime) < toMinutes(b.endTime) && toMinutes(a.endTime) > toMinutes(b.startTime);

export function parseAvailability(body) {
  if (!Array.isArray(body)) throw badRequest('Se esperaba una lista de franjas');
  const blocks = body.map((b) => ({ weekday: toInt(b?.weekday), startTime: str(b?.startTime), endTime: str(b?.endTime) }));
  blocks.forEach((b, i) => {
    const problem = blockProblem(b);
    if (problem) throw badRequest(`Franja ${i + 1}: ${problem}`);
  });
  if (blocks.some((a) => blocks.some((b) => cross(a, b)))) throw badRequest('Hay franjas que se cruzan en el mismo día');
  return blocks;
}
