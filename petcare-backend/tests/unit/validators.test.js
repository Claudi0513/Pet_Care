// Validadores de entrada: tras la reingeniería son módulos propios, sin Express ni base de datos.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parseLogin, parseRegistration } from '../../src/validators/authValidator.js';
import { parseBookingFilters, parseStatusChange, splitContact } from '../../src/validators/bookingValidator.js';
import { parseAvailability, parseService } from '../../src/validators/businessValidator.js';
import { parseSearchFilters } from '../../src/validators/catalogValidator.js';
import { parsePatient, parsePet } from '../../src/validators/petValidator.js';

// Ejecuta fn y devuelve el error HTTP que lanza (o falla si no lanza).
function httpError(fn) {
  try {
    fn();
  } catch (err) {
    return err;
  }
  assert.fail('se esperaba un error de validación');
}

const OWNER = {
  name: ' Ana Gómez ', email: 'ANA@Correo.CO', password: 'Clave1234', phone: '311 845 2210',
  document: '1.012.345.678', role: 'dueno', consent: true,
};

describe('validadores · registro e inicio de sesión', () => {
  it('normaliza los datos de un dueño válido', () => {
    const d = parseRegistration(OWNER);
    assert.equal(d.name, 'Ana Gómez');
    assert.equal(d.email, 'ana@correo.co');
    assert.equal(d.phone, '3118452210');
    assert.equal(d.document, '1012345678');
  });

  it('exige los datos del negocio solo al proveedor', () => {
    const err = httpError(() => parseRegistration({ ...OWNER, role: 'proveedor' }));
    assert.equal(err.status, 400);
    assert.deepEqual(Object.keys(err.details), ['businessName', 'category', 'locality', 'neighborhood']);
  });

  it('rechaza una contraseña sin números y la falta de autorización de datos', () => {
    const err = httpError(() => parseRegistration({ ...OWNER, password: 'soloLetras', consent: false }));
    assert.deepEqual(Object.keys(err.details), ['password', 'consent']);
  });

  it('pide correo y contraseña para iniciar sesión', () => {
    assert.equal(httpError(() => parseLogin({ email: 'a@b.co' })).status, 400);
    assert.deepEqual(parseLogin({ email: ' A@B.CO ', password: 'x' }), { email: 'a@b.co', password: 'x' });
  });
});

describe('validadores · mascotas y pacientes', () => {
  it('acepta edad 0 pero no peso 0', () => {
    assert.equal(parsePet({ name: 'Luna', species: 'gato', ageYears: 0 }).ageYears, 0);
    assert.deepEqual(Object.keys(httpError(() => parsePet({ name: 'Luna', species: 'gato', weightKg: 0 })).details), ['weightKg']);
  });

  it('valida especie, tamaño y nombre', () => {
    const err = httpError(() => parsePet({ name: 'L', species: 'dragón', size: 'enorme' }));
    assert.deepEqual(Object.keys(err.details), ['name', 'species', 'size']);
  });

  it('un paciente de mostrador exige propietario y celular de 10 dígitos', () => {
    const { pet, owner } = parsePatient({ name: 'Max', species: 'perro', ownerName: 'Carlos Ruiz', ownerPhone: '300-123-4567' });
    assert.equal(pet.name, 'Max');
    assert.deepEqual(owner, { ownerName: 'Carlos Ruiz', ownerPhone: '3001234567' });
    assert.deepEqual(Object.keys(httpError(() => parsePatient({ name: 'Max', species: 'perro' })).details), ['ownerName', 'ownerPhone']);
  });
});

describe('validadores · citas', () => {
  it('separa el nombre y el teléfono del contacto de una urgencia', () => {
    assert.deepEqual(splitContact('Pedro Pérez 300 123 4567'), { ownerName: 'Pedro Pérez', phone: '3001234567' });
    assert.deepEqual(splitContact('Ana 12'), { ownerName: 'Ana', phone: '' });
  });

  it('ignora filtros con valores no válidos', () => {
    assert.deepEqual(parseBookingFilters({ status: 'borrada', date: '2026-13-40', from: '2026-12-01' }),
      { status: null, date: null, from: '2026-12-01', to: null });
  });

  it('lee el cambio de estado aunque no llegue cuerpo', () => {
    assert.deepEqual(parseStatusChange(undefined), { status: '', notes: null, staffId: null });
  });
});

describe('validadores · negocio y búsqueda', () => {
  it('limpia las especies de un servicio y valida la duración', () => {
    const s = parseService({ name: 'Baño', price: 30000, durationMin: 45, species: ['perro', 'perro', 'pez'] });
    assert.deepEqual(s.species, ['perro']);
    assert.deepEqual(Object.keys(httpError(() => parseService({ name: 'Baño', price: 1, durationMin: 10, species: ['gato'] })).details), ['durationMin']);
  });

  it('rechaza franjas invertidas o que se cruzan', () => {
    assert.equal(httpError(() => parseAvailability({})).message, 'Se esperaba una lista de franjas');
    assert.equal(httpError(() => parseAvailability([{ weekday: 1, startTime: '10:00', endTime: '09:00' }])).message,
      'Franja 1: la hora final debe ser mayor que la inicial');
    assert.equal(httpError(() => parseAvailability([
      { weekday: 1, startTime: '08:00', endTime: '12:00' }, { weekday: 1, startTime: '11:00', endTime: '13:00' },
    ])).message, 'Hay franjas que se cruzan en el mismo día');
    assert.equal(parseAvailability([{ weekday: 0, startTime: '08:00', endTime: '12:00' }]).length, 1);
  });

  it('lee los filtros de la búsqueda pública', () => {
    assert.deepEqual(parseSearchFilters({ category: 'spa', species: 'gato', weekday: '0', maxPrice: 'abc', q: ' ba ' }),
      { category: null, species: 'gato', maxPrice: null, weekday: 0, locality: null, q: 'ba' });
  });
});
