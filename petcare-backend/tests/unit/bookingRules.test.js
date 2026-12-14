// Reglas de las citas: antes estaban dentro de la ruta PATCH /bookings/:id/status y solo se podían
// probar con la API y la base de datos; tras la reingeniería son funciones puras.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { STATUSES, TRANSITIONS, endTimeOf, statusChangeProblem } from '../../src/domain/bookingRules.js';

const TODAY = '2026-12-13';
const change = (role, from, to, date = TODAY) => statusChangeProblem({ role, from, to, date, today: TODAY });

describe('reglas de las citas · transiciones de estado', () => {
  it('el dueño solo puede cancelar citas pendientes o confirmadas', () => {
    assert.equal(change('dueno', 'pendiente', 'cancelada'), null);
    assert.equal(change('dueno', 'aceptada', 'cancelada'), null);
    assert.equal(change('dueno', 'pendiente', 'aceptada'), 'No se puede pasar una cita pendiente a aceptada');
    assert.equal(change('dueno', 'atendida', 'cancelada'), 'No se puede pasar una cita atendida a cancelada');
  });

  it('el proveedor confirma o rechaza las pendientes y atiende o cancela las confirmadas', () => {
    for (const to of ['aceptada', 'rechazada']) assert.equal(change('proveedor', 'pendiente', to), null);
    for (const to of ['atendida', 'cancelada']) assert.equal(change('proveedor', 'aceptada', to), null);
    assert.match(change('proveedor', 'pendiente', 'atendida'), /No se puede pasar/);
  });

  it('los estados finales no tienen salida', () => {
    for (const role of Object.keys(TRANSITIONS)) {
      for (const from of ['atendida', 'rechazada', 'cancelada']) {
        for (const to of STATUSES) assert.ok(change(role, from, to), `${role}: ${from} → ${to}`);
      }
    }
  });

  it('informa un estado vacío', () => {
    assert.equal(change('proveedor', 'pendiente', ''), 'No se puede pasar una cita pendiente a (vacío)');
  });

  it('solo marca como atendida una cita de hoy o anterior', () => {
    assert.equal(change('proveedor', 'aceptada', 'atendida', '2026-12-12'), null);
    assert.equal(change('proveedor', 'aceptada', 'atendida', '2026-12-14'),
      'Solo se puede marcar como atendida una cita de hoy o de días anteriores');
  });

  it('el dueño no cancela una cita que ya pasó', () => {
    assert.equal(change('dueno', 'aceptada', 'cancelada', '2026-12-12'), 'No se puede cancelar una cita que ya pasó');
    assert.equal(change('proveedor', 'aceptada', 'cancelada', '2026-12-12'), null);
  });
});

describe('reglas de las citas · hora final', () => {
  it('suma la duración del servicio a la hora de inicio', () => {
    assert.equal(endTimeOf('09:30', 45), '10:15');
    assert.equal(endTimeOf('08:00', 30), '08:30');
    assert.equal(endTimeOf('17:45', 75), '19:00');
  });
});
