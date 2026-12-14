// Validación de los datos de un profesional del equipo.
import { assertValid, str } from '../utils.js';

export function parseStaff(b = {}) {
  const s = { name: str(b.name), specialty: str(b.specialty), active: b.active !== false };
  assertValid({
    name: s.name.length < 3 && 'Escriba el nombre',
    specialty: s.specialty.length < 3 && 'Escriba la especialidad',
  });
  return s;
}
