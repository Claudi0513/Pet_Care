// Validación de la ficha de una mascota (dueño) y de un paciente de mostrador (clínica).
import { SIZES, SPECIES, assertValid, str } from '../utils.js';

const num = (v) => (v === '' || v == null ? null : Number(v));
const outOfRange = (v, min, max, minInclusive) =>
  v !== null && (Number.isNaN(v) || (minInclusive ? v < min : v <= min) || v >= max);

export function parsePet(b = {}, extraErrors = {}) {
  const pet = {
    name: str(b.name),
    species: str(b.species),
    breed: str(b.breed) || null,
    ageYears: num(b.ageYears),
    weightKg: num(b.weightKg),
    size: str(b.size) || null,
    notes: str(b.notes) || null,
  };
  assertValid({
    name: pet.name.length < 2 && 'Escriba el nombre de la mascota',
    species: !SPECIES.includes(pet.species) && 'Seleccione la especie',
    ageYears: outOfRange(pet.ageYears, 0, 40, true) && 'Edad no válida',
    weightKg: outOfRange(pet.weightKg, 0, 200, false) && 'Peso no válido',
    size: pet.size && !SIZES.includes(pet.size) && 'Tamaño no válido',
    ...extraErrors,
  });
  return pet;
}

export function parsePatient(b = {}) {
  const owner = { ownerName: str(b.ownerName), ownerPhone: str(b.ownerPhone).replace(/\D/g, '') };
  const pet = parsePet(b, {
    ownerName: owner.ownerName.length < 3 && 'Escriba el propietario',
    ownerPhone: owner.ownerPhone.length !== 10 && 'El teléfono debe tener 10 dígitos',
  });
  return { pet, owner };
}
