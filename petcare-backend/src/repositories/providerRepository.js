// Repositorio de proveedores (negocios).
import { query } from '../db.js';

const PROFILE_COLS = `id, business_name AS "businessName", category, locality, neighborhood, address, description`;

export async function insert(db, userId, p) {
  const { rows } = await db.query(
    `INSERT INTO providers (user_id, business_name, category, locality, neighborhood, address)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
    [userId, p.businessName, p.category, p.locality, p.neighborhood, p.address || null],
  );
  return rows[0].id;
}

// Bloquea la fila del proveedor hasta el fin de la transacción para que dos reservas
// simultáneas no tomen la misma hora.
export async function lock(db, providerId) {
  await db.query('SELECT id FROM providers WHERE id = $1 FOR UPDATE', [providerId]);
}

export async function search(f) {
  const { rows } = await query(
    `SELECT p.id, p.business_name AS "businessName", p.category, p.locality, p.neighborhood,
            p.description,
            MIN(s.price)::int AS "minPrice",
            COUNT(s.id)::int  AS "servicesCount",
            ARRAY(SELECT DISTINCT a.weekday FROM availability a
                   WHERE a.provider_id = p.id ORDER BY a.weekday) AS weekdays
       FROM providers p
       JOIN services s ON s.provider_id = p.id AND s.active
      WHERE ($1::text IS NULL OR p.category = $1)
        AND ($2::text IS NULL OR $2 = ANY (s.species))
        AND ($3::int  IS NULL OR s.price <= $3)
        AND ($4::int  IS NULL OR EXISTS (SELECT 1 FROM availability a
                                         WHERE a.provider_id = p.id AND a.weekday = $4))
        AND ($5::text IS NULL OR p.locality = $5)
        AND ($6::text IS NULL OR p.business_name ILIKE '%' || $6 || '%'
                             OR p.neighborhood  ILIKE '%' || $6 || '%'
                             OR s.name          ILIKE '%' || $6 || '%')
      GROUP BY p.id
      ORDER BY "minPrice", p.business_name`,
    [f.category, f.species, f.maxPrice, f.weekday, f.locality, f.q],
  );
  return rows;
}

export async function findPublic(id) {
  const { rows } = await query(
    `SELECT p.id, p.business_name AS "businessName", p.category, p.locality, p.neighborhood,
            p.address, p.description, u.phone, u.email
       FROM providers p JOIN users u ON u.id = p.user_id
      WHERE p.id = $1`,
    [id],
  );
  return rows[0];
}

export async function findProfile(id) {
  const { rows } = await query(`SELECT ${PROFILE_COLS} FROM providers WHERE id = $1`, [id]);
  return rows[0];
}

export async function updateProfile(id, d) {
  const { rows } = await query(
    `UPDATE providers SET business_name = $2, category = $3, locality = $4, neighborhood = $5,
            address = $6, description = $7
      WHERE id = $1
     RETURNING ${PROFILE_COLS}`,
    [id, d.businessName, d.category, d.locality, d.neighborhood, d.address, d.description],
  );
  return rows[0];
}
