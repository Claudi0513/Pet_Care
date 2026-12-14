// Validación de los datos de entrada de las citas: filtros, reserva del dueño, cita de la clínica,
// urgencia y cambio de estado. No consulta la base de datos.
import { SPECIES, assertValid, isDate, isTime, str, toInt } from '../utils.js';
import { STATUSES } from '../domain/bookingRules.js';

const dateOrNull = (v) => (isDate(str(v)) ? str(v) : null);

export function parseBookingFilters(q = {}) {
  return {
    status: STATUSES.includes(q.status) ? q.status : null,
    date: dateOrNull(q.date),
    from: dateOrNull(q.from),
    to: dateOrNull(q.to),
  };
}

const readBooking = (b) => ({
  serviceId: toInt(b.serviceId),
  petId: toInt(b.petId),
  staffId: toInt(b.staffId),
  date: str(b.date),
  startTime: str(b.startTime),
  notes: str(b.notes) || null,
});

export function parseOwnerBooking(b = {}) {
  const data = readBooking(b);
  assertValid({
    serviceId: !data.serviceId && 'Seleccione un servicio',
    petId: !data.petId && 'Seleccione la mascota',
    date: !isDate(data.date) && 'Seleccione una fecha',
    startTime: !isTime(data.startTime) && 'Seleccione una hora',
  });
  return data;
}

export function parseClinicBooking(b = {}) {
  const data = readBooking(b);
  assertValid({
    petId: !data.petId && 'Seleccione la mascota',
    serviceId: !data.serviceId && 'Seleccione el servicio',
    date: !isDate(data.date) && 'Elige una fecha.',
    startTime: !isTime(data.startTime) && 'Elige una hora.',
  });
  return data;
}

// El contacto de una urgencia llega en un solo campo («Pedro Pérez 300 123 4567»):
// se separa el nombre del teléfono.
export function splitContact(contact) {
  const phone = (contact.match(/\d[\d\s]{8,}\d/)?.[0] ?? '').replace(/\D/g, '');
  const ownerName = contact.replace(/[^\p{L}\s.'-]/gu, ' ').replace(/\s+/g, ' ').trim();
  return { ownerName, phone };
}

export function parseUrgent(b = {}) {
  const data = { petName: str(b.petName), species: str(b.species), symptoms: str(b.symptoms) };
  const { ownerName, phone } = splitContact(str(b.ownerContact));
  assertValid({
    petName: data.petName.length < 2 && 'Escribe el nombre.',
    species: !SPECIES.includes(data.species) && 'Selecciona la especie.',
    ownerContact: (ownerName.length < 3 || phone.length < 7) && 'Escribe el nombre y el teléfono del propietario.',
    symptoms: data.symptoms.length < 5 && 'Describe los síntomas.',
  });
  return { ...data, ownerName, phone };
}

export function parseStatusChange(b) {
  const body = b ?? {};
  return { status: str(body.status), notes: str(body.notes) || null, staffId: toInt(body.staffId) };
}
