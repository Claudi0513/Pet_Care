// Repositorio de usuarios: única capa que escribe SQL sobre la tabla users.
import { query } from '../db.js';

export async function findProfile(userId) {
  const { rows } = await query(
    `SELECT u.id, u.name, u.email, u.phone, u.role,
            p.id AS provider_id, p.business_name, p.category
       FROM users u LEFT JOIN providers p ON p.user_id = u.id
      WHERE u.id = $1`,
    [userId],
  );
  return rows[0];
}

export async function findSessionUser(userId) {
  const { rows } = await query(
    `SELECT u.id, u.name, u.email, u.phone, u.role, p.id AS provider_id
       FROM users u LEFT JOIN providers p ON p.user_id = u.id
      WHERE u.id = $1`,
    [userId],
  );
  return rows[0];
}

export async function emailExists(email) {
  const { rowCount } = await query('SELECT 1 FROM users WHERE email = $1', [email]);
  return rowCount > 0;
}

export async function findCredentials(email) {
  const { rows } = await query('SELECT id, password_hash FROM users WHERE email = $1', [email]);
  return rows[0];
}

export async function insert(db, u) {
  const { rows } = await db.query(
    `INSERT INTO users (name, email, password_hash, phone, document, role, data_consent_at)
     VALUES ($1, $2, $3, $4, $5, $6, now()) RETURNING id`,
    [u.name, u.email, u.passwordHash, u.phone, u.document, u.role],
  );
  return rows[0].id;
}
