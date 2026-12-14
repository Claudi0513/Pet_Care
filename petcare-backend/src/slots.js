// Cálculo de la agenda: horas libres, validación de una hora concreta y primer espacio libre.
// Recibe `db` (pool o transacción) para poder ejecutarse dentro de la misma transacción de la reserva.
import { listBlocksOfDay } from './repositories/availabilityRepository.js';
import { listBusyOfDay, overlaps } from './repositories/bookingRepository.js';
import { addDays, fromMinutes, nowInBogota, toMinutes, weekdayOf } from './utils.js';

const STEP_MIN = 30;
const MIN_NOTICE_MIN = 30;
const LATE_TOLERANCE_MIN = 15;

export async function computeSlots(db, providerId, durationMin, date) {
  const today = nowInBogota();
  if (date < today.date) return [];

  const [blocks, taken] = await Promise.all([
    listBlocksOfDay(db, providerId, weekdayOf(date)),
    listBusyOfDay(db, providerId, date),
  ]);

  const busy = taken.map((b) => [toMinutes(b.start_time), toMinutes(b.end_time)]);
  const minStart = date === today.date ? today.minutes + MIN_NOTICE_MIN : 0;

  const slots = [];
  for (const a of blocks) {
    const end = toMinutes(a.end_time);
    for (let s = toMinutes(a.start_time); s + durationMin <= end; s += STEP_MIN) {
      if (s < minStart) continue;
      const e = s + durationMin;
      if (!busy.some(([bs, be]) => s < be && e > bs)) slots.push(fromMinutes(s));
    }
  }
  return [...new Set(slots)].sort();
}

// Devuelve el motivo por el que la hora no sirve, o null si está libre (citas creadas por la clínica).
export async function checkTimeFree(db, providerId, durationMin, date, startTime) {
  const today = nowInBogota();
  const start = toMinutes(startTime);
  const end = start + durationMin;
  if (date < today.date || (date === today.date && start < today.minutes - LATE_TOLERANCE_MIN)) {
    return 'La fecha y hora ya pasaron';
  }
  const blocks = await listBlocksOfDay(db, providerId, weekdayOf(date));
  const fits = blocks.some((a) => start >= toMinutes(a.start_time) && end <= toMinutes(a.end_time));
  if (!fits) return 'Esa hora está fuera del horario de atención';
  if (await overlaps(db, providerId, date, fromMinutes(start), fromMinutes(end))) return 'Ya hay una cita en ese horario';
  return null;
}

// Primer espacio libre a partir de una fecha, buscando como máximo `days` días.
export async function firstFreeSlot(db, providerId, durationMin, fromDate, days) {
  for (let i = 0, date = fromDate; i < days; i++, date = addDays(date, 1)) {
    const free = await computeSlots(db, providerId, durationMin, date);
    if (free.length) return { date, start: free[0] };
  }
  return null;
}
