// Repositorio de profesionales (staff) de cada proveedor.
import { query } from '../db.js';

const STAFF_SELECT = `
  SELECT st.id, st.name, st.specialty, st.active,
         COUNT(b.id)::int AS total,
         COUNT(b.id) FILTER (WHERE b.status = 'atendida')::int  AS attended,
         COUNT(b.id) FILTER (WHERE b.status = 'cancelada')::int AS cancelled,
         COUNT(b.id) FILTER (WHERE b.status = 'aceptada' AND b.booking_date >= $2::date)::int AS upcoming,
         COALESCE(SUM(b.price) FILTER (WHERE b.status = 'atendida'), 0)::int AS income
    FROM staff st LEFT JOIN bookings b ON b.staff_id = st.id`;

export async function insert(db, providerId, s) {
  const { rows } = await db.query(
    'INSERT INTO staff (provider_id, name, specialty, active) VALUES ($1, $2, $3, $4) RETURNING id',
    [providerId, s.name, s.specialty, s.active ?? true],
  );
  return rows[0].id;
}

export async function belongsTo(db, staffId, providerId) {
  const { rowCount } = await db.query('SELECT 1 FROM staff WHERE id = $1 AND provider_id = $2', [staffId, providerId]);
  return rowCount > 0;
}

export async function listWithStats(providerId, today) {
  const { rows } = await query(
    `${STAFF_SELECT} WHERE st.provider_id = $1 GROUP BY st.id ORDER BY st.active DESC, st.id`,
    [providerId, today],
  );
  return rows;
}

export async function findWithStats(id, today) {
  const { rows } = await query(`${STAFF_SELECT} WHERE st.id = $1 GROUP BY st.id`, [id, today]);
  return rows[0];
}

export async function update(id, providerId, s) {
  const { rowCount } = await query(
    'UPDATE staff SET name = $3, specialty = $4, active = $5 WHERE id = $1 AND provider_id = $2',
    [id, providerId, s.name, s.specialty, s.active],
  );
  return rowCount > 0;
}

export async function remove(id, providerId) {
  const { rowCount } = await query('DELETE FROM staff WHERE id = $1 AND provider_id = $2', [id, providerId]);
  return rowCount > 0;
}

// Profesional que se asigna a una cita urgente: primero medicina general.
export async function findForUrgent(db, providerId) {
  const { rows } = await db.query(
    `SELECT id, name FROM staff WHERE provider_id = $1 AND active
      ORDER BY (specialty ILIKE '%general%') DESC, id LIMIT 1`,
    [providerId],
  );
  return rows[0];
}
