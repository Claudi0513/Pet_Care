// Repositorio de mascotas: las del dueño (owner_id) y los pacientes de mostrador de la clínica (provider_id).
import { query } from '../db.js';

const OWNER_COLS = `id, name, species, breed, age_years AS "ageYears", weight_kg AS "weightKg", size, notes`;

const PATIENT_SELECT = `
  SELECT pe.id, pe.name, pe.species, pe.breed, pe.age_years AS "ageYears", pe.weight_kg AS "weightKg",
         pe.size, pe.notes, pe.created_at AS "createdAt",
         COALESCE(pe.provider_id = $1, FALSE) AS editable,
         COALESCE(u.name, pe.owner_name)   AS "ownerName",
         COALESCE(u.phone, pe.owner_phone) AS "ownerPhone",
         u.email AS "ownerEmail",
         (pe.owner_id IS NOT NULL) AS "hasAccount",
         (SELECT to_char(max(b.booking_date), 'YYYY-MM-DD') FROM bookings b
           WHERE b.pet_id = pe.id AND b.provider_id = $1 AND b.status = 'atendida') AS "lastVisit",
         (SELECT json_build_object('date', to_char(b.booking_date, 'YYYY-MM-DD'), 'service', s.name)
            FROM bookings b JOIN services s ON s.id = b.service_id
           WHERE b.pet_id = pe.id AND b.provider_id = $1 AND b.status IN ('pendiente', 'aceptada')
             AND b.booking_date >= $2::date
           ORDER BY b.booking_date, b.start_time LIMIT 1) AS "nextVisit",
         COALESCE((SELECT json_agg(h) FROM (
             SELECT s.name AS service, to_char(b.booking_date, 'YYYY-MM-DD') AS date
               FROM bookings b JOIN services s ON s.id = b.service_id
              WHERE b.pet_id = pe.id AND b.provider_id = $1 AND b.status = 'atendida'
              ORDER BY b.booking_date DESC LIMIT 3) h), '[]'::json) AS history
    FROM pets pe LEFT JOIN users u ON u.id = pe.owner_id`;

// ---------- mascotas del dueño ----------
export async function listByOwner(ownerId) {
  const { rows } = await query(`SELECT ${OWNER_COLS} FROM pets WHERE owner_id = $1 ORDER BY name`, [ownerId]);
  return rows;
}

export async function insertForOwner(ownerId, p) {
  const { rows } = await query(
    `INSERT INTO pets (owner_id, name, species, breed, age_years, weight_kg, size, notes)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING ${OWNER_COLS}`,
    [ownerId, p.name, p.species, p.breed, p.ageYears, p.weightKg, p.size, p.notes],
  );
  return rows[0];
}

export async function updateForOwner(id, ownerId, p) {
  const { rows } = await query(
    `UPDATE pets SET name = $3, species = $4, breed = $5, age_years = $6, weight_kg = $7, size = $8, notes = $9
      WHERE id = $1 AND owner_id = $2 RETURNING ${OWNER_COLS}`,
    [id, ownerId, p.name, p.species, p.breed, p.ageYears, p.weightKg, p.size, p.notes],
  );
  return rows[0];
}

export async function hasAttendedBookings(id, ownerId) {
  const { rowCount } = await query(
    `SELECT 1 FROM bookings WHERE pet_id = $1 AND owner_id = $2 AND status = 'atendida' LIMIT 1`,
    [id, ownerId],
  );
  return rowCount > 0;
}

export async function hasActiveBookings(id, ownerId) {
  const { rowCount } = await query(
    `SELECT 1 FROM bookings WHERE pet_id = $1 AND owner_id = $2 AND status IN ('pendiente', 'aceptada')`,
    [id, ownerId],
  );
  return rowCount > 0;
}

export async function removeForOwner(id, ownerId) {
  const { rowCount } = await query('DELETE FROM pets WHERE id = $1 AND owner_id = $2', [id, ownerId]);
  return rowCount > 0;
}

export async function findOwnedSpecies(db, petId, ownerId) {
  const { rows } = await db.query('SELECT id, species FROM pets WHERE id = $1 AND owner_id = $2', [petId, ownerId]);
  return rows[0];
}

// ---------- pacientes de la clínica ----------
export async function listPatients(providerId, today) {
  const { rows } = await query(
    `${PATIENT_SELECT}
      WHERE pe.provider_id = $1
         OR EXISTS (SELECT 1 FROM bookings b WHERE b.pet_id = pe.id AND b.provider_id = $1)
      ORDER BY "lastVisit" DESC NULLS LAST, pe.name`,
    [providerId, today],
  );
  return rows;
}

export async function findPatient(providerId, today, petId) {
  const { rows } = await query(`${PATIENT_SELECT} WHERE pe.id = $3`, [providerId, today, petId]);
  return rows[0];
}

export async function insertPatient(db, providerId, owner, p) {
  const { rows } = await db.query(
    `INSERT INTO pets (provider_id, owner_name, owner_phone, name, species, breed, age_years, weight_kg, size, notes)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id`,
    [providerId, owner.ownerName, owner.ownerPhone, p.name, p.species, p.breed ?? null, p.ageYears ?? null,
      p.weightKg ?? null, p.size ?? null, p.notes ?? null],
  );
  return rows[0].id;
}

export async function updatePatient(id, providerId, owner, p) {
  const { rowCount } = await query(
    `UPDATE pets SET name = $3, species = $4, breed = $5, age_years = $6, weight_kg = $7, size = $8, notes = $9,
            owner_name = $10, owner_phone = $11
      WHERE id = $1 AND provider_id = $2`,
    [id, providerId, p.name, p.species, p.breed, p.ageYears, p.weightKg, p.size, p.notes, owner.ownerName, owner.ownerPhone],
  );
  return rowCount > 0;
}

// Mascota que la clínica puede agendar: registrada por ella o que ya tuvo citas con ella.
export async function findSchedulable(db, petId, providerId) {
  const { rows } = await db.query(
    `SELECT id, owner_id, species FROM pets pe
      WHERE id = $1 AND (provider_id = $2 OR EXISTS (SELECT 1 FROM bookings b WHERE b.pet_id = pe.id AND b.provider_id = $2))`,
    [petId, providerId],
  );
  return rows[0];
}
