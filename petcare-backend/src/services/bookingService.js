// Casos de uso de las citas: listar, reservar (dueño), agendar (clínica), urgencias y cambios de estado.
import { pool, withTransaction } from '../db.js';
import * as bookings from '../repositories/bookingRepository.js';
import * as pets from '../repositories/petRepository.js';
import * as providers from '../repositories/providerRepository.js';
import * as services from '../repositories/serviceRepository.js';
import * as staff from '../repositories/staffRepository.js';
import { checkTimeFree, computeSlots, firstFreeSlot } from '../slots.js';
import { HttpError, badRequest, forbidden, notFound, nowInBogota } from '../utils.js';
import {
  parseBookingFilters, parseClinicBooking, parseOwnerBooking, parseStatusChange, parseUrgent,
} from '../validators/bookingValidator.js';
import { endTimeOf, statusChangeProblem } from '../domain/bookingRules.js';

const URGENT_SEARCH_DAYS = 7;

export const get = (id) => bookings.findById(id);

export function list(user, query) {
  const isOwner = user.role === 'dueno';
  return bookings.list({
    scope: isOwner ? 'owner' : 'provider',
    id: isOwner ? user.id : user.provider_id,
    ...parseBookingFilters(query),
  });
}

// Reserva del dueño: nace «pendiente» y solo puede tomar una hora que siga libre.
export async function createByOwner(user, body) {
  const data = parseOwnerBooking(body);
  const id = await withTransaction(async (db) => {
    const service = await services.findActive(db, data.serviceId);
    if (!service) throw notFound('El servicio ya no está disponible');
    const pet = await pets.findOwnedSpecies(db, data.petId, user.id);
    if (!pet) throw badRequest('Seleccione una de sus mascotas');
    if (!service.species.includes(pet.species)) throw badRequest('Este servicio no atiende la especie de su mascota');

    await providers.lock(db, service.provider_id);
    const free = await computeSlots(db, service.provider_id, service.duration_min, data.date);
    if (!free.includes(data.startTime)) throw new HttpError(409, 'Ese horario ya no está disponible. Elija otro');

    return bookings.insert(db, {
      ownerId: user.id, petId: data.petId, serviceId: service.id, providerId: service.provider_id,
      date: data.date, startTime: data.startTime, endTime: endTimeOf(data.startTime, service.duration_min),
      price: service.price, status: 'pendiente', ownerNotes: data.notes,
    });
  });
  return get(id);
}

export async function changeStatus(user, id, body) {
  const { status, notes, staffId } = parseStatusChange(body);
  const booking = await bookings.findForStatusChange(id);
  if (!booking) throw notFound('Cita no encontrada');

  const isOwner = user.role === 'dueno';
  if (isOwner ? booking.owner_id !== user.id : booking.provider_id !== user.provider_id) throw forbidden();

  const problem = statusChangeProblem({
    role: isOwner ? 'dueno' : 'proveedor', from: booking.status, to: status, date: booking.date, today: nowInBogota().date,
  });
  if (problem) throw badRequest(problem);
  if (!isOwner && staffId && !(await staff.belongsTo(pool, staffId, user.provider_id))) {
    throw badRequest('Profesional no válido');
  }

  await bookings.updateStatus(id, { status, byProvider: !isOwner, notes, staffId });
  return get(id);
}

// Cita creada por la clínica: nace «aceptada»; la hora es libre pero no puede cruzarse con otra.
export async function createByClinic(providerId, body) {
  const data = parseClinicBooking(body);
  const id = await withTransaction(async (db) => {
    const service = await services.findActiveOfProvider(db, data.serviceId, providerId);
    if (!service) throw badRequest('Servicio no válido');
    const pet = await pets.findSchedulable(db, data.petId, providerId);
    if (!pet) throw badRequest('Mascota no válida');
    if (!service.species.includes(pet.species)) throw badRequest('Ese servicio no atiende la especie de la mascota');
    if (data.staffId && !(await staff.belongsTo(db, data.staffId, providerId))) throw badRequest('Profesional no válido');

    await providers.lock(db, providerId);
    const problem = await checkTimeFree(db, providerId, service.duration_min, data.date, data.startTime);
    if (problem) throw badRequest(problem, { startTime: problem });

    return bookings.insert(db, {
      ownerId: pet.owner_id, petId: data.petId, serviceId: data.serviceId, providerId, staffId: data.staffId,
      date: data.date, startTime: data.startTime, endTime: endTimeOf(data.startTime, service.duration_min),
      price: service.price, status: 'aceptada', providerNotes: data.notes,
    });
  });
  return get(id);
}

// Urgencia: registra la mascota y toma el primer espacio libre de los próximos 7 días.
export async function createUrgent(providerId, body) {
  const data = parseUrgent(body);
  const id = await withTransaction(async (db) => {
    const service = await services.findForUrgent(db, providerId, data.species);
    if (!service) throw badRequest('No tiene un servicio activo que atienda esa especie');

    await providers.lock(db, providerId);
    const slot = await firstFreeSlot(db, providerId, service.duration_min, nowInBogota().date, URGENT_SEARCH_DAYS);
    if (!slot) throw badRequest('No hay espacios libres en los próximos 7 días');

    const professional = await staff.findForUrgent(db, providerId);
    const petId = await pets.insertPatient(db, providerId, { ownerName: data.ownerName, ownerPhone: data.phone },
      { name: data.petName, species: data.species, notes: 'Ingresó por urgencia' });
    return bookings.insert(db, {
      petId, serviceId: service.id, providerId, staffId: professional?.id ?? null,
      date: slot.date, startTime: slot.start, endTime: endTimeOf(slot.start, service.duration_min),
      price: service.price, status: 'aceptada', urgent: true, ownerNotes: data.symptoms,
    });
  });
  return get(id);
}
