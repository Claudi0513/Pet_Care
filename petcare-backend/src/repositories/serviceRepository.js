// Repositorio de servicios publicados por los proveedores.
import { query } from '../db.js';

const COLS = `id, name, description, price, duration_min AS "durationMin", species, active`;

export async function listActivePublic(providerId) {
  const { rows } = await query(
    `SELECT id, name, description, price, duration_min AS "durationMin", species
       FROM services WHERE provider_id = $1 AND active ORDER BY price`,
    [providerId],
  );
  return rows;
}

export async function findActiveDuration(serviceId, providerId) {
  const { rows } = await query(
    'SELECT duration_min FROM services WHERE id = $1 AND provider_id = $2 AND active',
    [serviceId, providerId],
  );
  return rows[0]?.duration_min;
}

// Servicio activo de cualquier proveedor (reserva hecha por el dueño).
export async function findActive(db, serviceId) {
  const { rows } = await db.query(
    'SELECT id, provider_id, price, duration_min, species FROM services WHERE id = $1 AND active',
    [serviceId],
  );
  return rows[0];
}

// Servicio activo de un proveedor concreto (cita creada por la clínica).
export async function findActiveOfProvider(db, serviceId, providerId) {
  const { rows } = await db.query(
    'SELECT id, price, duration_min, species FROM services WHERE id = $1 AND provider_id = $2 AND active',
    [serviceId, providerId],
  );
  return rows[0];
}

// Servicio para una urgencia: el primero que atienda la especie, preferiblemente una consulta.
export async function findForUrgent(db, providerId, species) {
  const { rows } = await db.query(
    `SELECT id, price, duration_min FROM services
      WHERE provider_id = $1 AND active AND $2 = ANY (species)
      ORDER BY (name ILIKE 'consulta%') DESC, price LIMIT 1`,
    [providerId, species],
  );
  return rows[0];
}

export async function listByProvider(providerId) {
  const { rows } = await query(
    `SELECT ${COLS} FROM services WHERE provider_id = $1 ORDER BY active DESC, name`,
    [providerId],
  );
  return rows;
}

export async function insert(providerId, s) {
  const { rows } = await query(
    `INSERT INTO services (provider_id, name, description, price, duration_min, species, active)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING ${COLS}`,
    [providerId, s.name, s.description, s.price, s.durationMin, s.species, s.active],
  );
  return rows[0];
}

export async function update(id, providerId, s) {
  const { rows } = await query(
    `UPDATE services SET name = $3, description = $4, price = $5, duration_min = $6, species = $7, active = $8
      WHERE id = $1 AND provider_id = $2 RETURNING ${COLS}`,
    [id, providerId, s.name, s.description, s.price, s.durationMin, s.species, s.active],
  );
  return rows[0];
}

export async function isUsed(id) {
  const { rowCount } = await query('SELECT 1 FROM bookings WHERE service_id = $1 LIMIT 1', [id]);
  return rowCount > 0;
}

export async function deactivate(id, providerId) {
  const { rowCount } = await query('UPDATE services SET active = FALSE WHERE id = $1 AND provider_id = $2', [id, providerId]);
  return rowCount > 0;
}

export async function remove(id, providerId) {
  const { rowCount } = await query('DELETE FROM services WHERE id = $1 AND provider_id = $2', [id, providerId]);
  return rowCount > 0;
}
