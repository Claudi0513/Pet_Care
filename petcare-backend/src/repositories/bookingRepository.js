// Repositorio de citas (bookings).
import { query } from '../db.js';

const ACTIVE = `('pendiente', 'aceptada', 'atendida')`;

const SELECT_BOOKING = `
  SELECT b.id, b.status, b.urgent, to_char(b.booking_date, 'YYYY-MM-DD') AS date,
         to_char(b.start_time, 'HH24:MI') AS "startTime", to_char(b.end_time, 'HH24:MI') AS "endTime",
         b.price, b.owner_notes AS "ownerNotes", b.provider_notes AS "providerNotes",
         b.created_at AS "createdAt", b.updated_at AS "updatedAt",
         json_build_object('id', s.id, 'name', s.name, 'durationMin', s.duration_min) AS service,
         json_build_object('id', pe.id, 'name', pe.name, 'species', pe.species, 'breed', pe.breed,
                           'size', pe.size, 'notes', pe.notes) AS pet,
         json_build_object('id', pr.id, 'businessName', pr.business_name, 'category', pr.category,
                           'neighborhood', pr.neighborhood, 'address', pr.address, 'phone', pu.phone) AS provider,
         json_build_object('id', ou.id, 'name', COALESCE(ou.name, pe.owner_name),
                           'phone', COALESCE(ou.phone, pe.owner_phone), 'email', ou.email) AS owner,
         CASE WHEN st.id IS NULL THEN NULL
              ELSE json_build_object('id', st.id, 'name', st.name, 'specialty', st.specialty) END AS staff
    FROM bookings b
    JOIN services s   ON s.id = b.service_id
    JOIN pets pe      ON pe.id = b.pet_id
    JOIN providers pr ON pr.id = b.provider_id
    JOIN users pu     ON pu.id = pr.user_id
    LEFT JOIN users ou ON ou.id = pe.owner_id
    LEFT JOIN staff st ON st.id = b.staff_id`;

export async function findById(id) {
  const { rows } = await query(`${SELECT_BOOKING} WHERE b.id = $1`, [id]);
  return rows[0];
}

// f.scope: 'owner' (citas de las mascotas de un dueño) o 'provider' (citas de un negocio).
export async function list(f) {
  const { rows } = await query(
    `${SELECT_BOOKING}
      WHERE ${f.scope === 'owner' ? 'pe.owner_id' : 'b.provider_id'} = $1
        AND ($2::text IS NULL OR b.status = $2)
        AND ($3::date IS NULL OR b.booking_date = $3)
        AND ($4::date IS NULL OR b.booking_date >= $4)
        AND ($5::date IS NULL OR b.booking_date <= $5)
      ORDER BY b.booking_date, b.start_time`,
    [f.id, f.status, f.date, f.from, f.to],
  );
  return rows;
}

// Una sola sentencia para las tres formas de crear una cita (dueño, clínica y urgencia).
export async function insert(db, b) {
  const { rows } = await db.query(
    `INSERT INTO bookings (owner_id, pet_id, service_id, provider_id, staff_id, booking_date, start_time, end_time,
                           price, status, urgent, owner_notes, provider_notes)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) RETURNING id`,
    [b.ownerId ?? null, b.petId, b.serviceId, b.providerId, b.staffId ?? null, b.date, b.startTime, b.endTime,
      b.price, b.status, b.urgent ?? false, b.ownerNotes ?? null, b.providerNotes ?? null],
  );
  return rows[0].id;
}

export async function findForStatusChange(id) {
  const { rows } = await query(
    `SELECT b.provider_id, b.status, pe.owner_id, to_char(b.booking_date, 'YYYY-MM-DD') AS date
       FROM bookings b JOIN pets pe ON pe.id = b.pet_id WHERE b.id = $1`,
    [id],
  );
  return rows[0];
}

// Las notas y el profesional solo los cambia el proveedor (byProvider = true).
export async function updateStatus(id, { status, byProvider, notes, staffId }) {
  await query(
    `UPDATE bookings SET status = $2, updated_at = now(),
            provider_notes = CASE WHEN $3::boolean THEN COALESCE($4, provider_notes) ELSE provider_notes END,
            staff_id = CASE WHEN $3::boolean THEN COALESCE($5, staff_id) ELSE staff_id END
      WHERE id = $1`,
    [id, status, byProvider, notes, staffId],
  );
}

// Citas que ocupan agenda en un día (las canceladas y rechazadas liberan el horario).
export async function listBusyOfDay(db, providerId, date) {
  const { rows } = await db.query(
    `SELECT start_time, end_time FROM bookings
      WHERE provider_id = $1 AND booking_date = $2 AND status IN ${ACTIVE}`,
    [providerId, date],
  );
  return rows;
}

export async function overlaps(db, providerId, date, start, end) {
  const { rowCount } = await db.query(
    `SELECT 1 FROM bookings
      WHERE provider_id = $1 AND booking_date = $2 AND status IN ${ACTIVE}
        AND start_time < $4::time AND end_time > $3::time`,
    [providerId, date, start, end],
  );
  return rowCount > 0;
}
