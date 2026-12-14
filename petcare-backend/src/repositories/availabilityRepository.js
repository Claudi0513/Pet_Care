// Repositorio del horario semanal de atención.
import { query } from '../db.js';

export async function listByProvider(providerId) {
  const { rows } = await query(
    `SELECT weekday, to_char(start_time, 'HH24:MI') AS "startTime", to_char(end_time, 'HH24:MI') AS "endTime"
       FROM availability WHERE provider_id = $1 ORDER BY weekday, start_time`,
    [providerId],
  );
  return rows;
}

// Franjas de un día de la semana, en el formato que usa el cálculo de horas libres.
export async function listBlocksOfDay(db, providerId, weekday) {
  const { rows } = await db.query(
    `SELECT start_time, end_time FROM availability
      WHERE provider_id = $1 AND weekday = $2 ORDER BY start_time`,
    [providerId, weekday],
  );
  return rows;
}

export async function replaceAll(db, providerId, blocks) {
  await db.query('DELETE FROM availability WHERE provider_id = $1', [providerId]);
  for (const b of blocks) {
    await db.query(
      'INSERT INTO availability (provider_id, weekday, start_time, end_time) VALUES ($1, $2, $3, $4)',
      [providerId, b.weekday, b.startTime, b.endTime],
    );
  }
}
