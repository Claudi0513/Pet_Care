// Reglas de negocio de las citas, escritas como funciones puras para poder probarlas sin base de datos.
import { fromMinutes, toMinutes } from '../utils.js';

export const STATUSES = ['pendiente', 'aceptada', 'atendida', 'rechazada', 'cancelada'];

// Transiciones permitidas según quién hace el cambio (ver docs/arquitectura.md, «Estados de una cita»).
export const TRANSITIONS = {
  dueno: { pendiente: ['cancelada'], aceptada: ['cancelada'] },
  proveedor: { pendiente: ['aceptada', 'rechazada'], aceptada: ['atendida', 'cancelada'] },
};

export const endTimeOf = (startTime, durationMin) => fromMinutes(toMinutes(startTime) + durationMin);

// Devuelve el motivo por el que no se puede cambiar el estado, o null si el cambio es válido.
export function statusChangeProblem({ role, from, to, date, today }) {
  if (!(TRANSITIONS[role]?.[from] || []).includes(to)) {
    return `No se puede pasar una cita ${from} a ${to || '(vacío)'}`;
  }
  if (to === 'atendida' && date > today) {
    return 'Solo se puede marcar como atendida una cita de hoy o de días anteriores';
  }
  if (role === 'dueno' && date < today) return 'No se puede cancelar una cita que ya pasó';
  return null;
}
