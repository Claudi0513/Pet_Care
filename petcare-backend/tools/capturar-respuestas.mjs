// Prueba de caracterización («golden master») para la reingeniería.
// Llama a la API con las cuentas de prueba y guarda, en un JSON estable, el código HTTP y el cuerpo
// de cada respuesta. Se ejecuta con la versión anterior y con la nueva, sobre datos de prueba recién
// cargados, y los dos archivos deben ser idénticos: así se comprueba que la reestructuración
// no cambió el comportamiento externo.
//
// Uso (con la API arriba):  node tools/capturar-respuestas.mjs > respuestas.json

const API = process.env.API_URL || 'http://localhost:3000/api';
const PASSWORD = 'PetCare123';
const VOLATILE = new Set(['createdAt', 'updatedAt', 'time', 'token']);

async function call(method, path, { body, token } = {}) {
  const res = await fetch(API + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: res.status, body: await res.json().catch(() => null) };
}

const clean = (v) => {
  if (Array.isArray(v)) return v.map(clean);
  if (v && typeof v === 'object') {
    return Object.fromEntries(Object.entries(v).filter(([k]) => !VOLATILE.has(k)).map(([k, x]) => [k, clean(x)]));
  }
  return v;
};

const login = async (email) => (await call('POST', '/auth/login', { body: { email, password: PASSWORD } })).body.token;
const owner = await login('dueno@petcare.co');
const clinic = await login('proveedor@petcare.co');
const [huellitas] = (await call('GET', '/providers?q=Huellitas')).body;
const detail = (await call('GET', `/providers/${huellitas.id}`)).body;
const serviceId = detail.services[0].id;
const tomorrow = new Date(Date.now() + 86400000).toLocaleDateString('en-CA', { timeZone: 'America/Bogota' });

const cases = [
  ['GET', '/health'],
  ['GET', '/no-existe'],
  ['GET', '/providers/meta'],
  ['GET', '/providers'],
  ['GET', '/providers?category=veterinaria&species=gato'],
  ['GET', '/providers?maxPrice=40000&q=ba'],
  ['GET', `/providers/${huellitas.id}`],
  ['GET', '/providers/999999'],
  ['GET', `/providers/${huellitas.id}/slots?serviceId=${serviceId}&date=${tomorrow}`],
  ['GET', `/providers/${huellitas.id}/slots?serviceId=${serviceId}&date=mañana`],
  ['GET', '/auth/me', { token: owner }],
  ['GET', '/auth/me', { token: clinic }],
  ['GET', '/auth/me'],
  ['GET', '/auth/me', { token: 'token-invalido' }],
  ['POST', '/auth/login', { body: { email: 'dueno@petcare.co', password: 'mala' } }],
  ['POST', '/auth/login', { body: {} }],
  ['POST', '/auth/register', { body: { role: 'proveedor' } }],
  ['GET', '/pets', { token: owner }],
  ['GET', '/pets', { token: clinic }],
  ['POST', '/pets', { token: owner, body: { name: 'X', species: 'dragon', ageYears: 50 } }],
  ['GET', '/bookings', { token: owner }],
  ['GET', '/bookings?status=aceptada', { token: clinic }],
  ['GET', `/bookings?date=${tomorrow}`, { token: clinic }],
  ['POST', '/bookings', { token: owner, body: {} }],
  ['PATCH', '/bookings/999999/status', { token: clinic, body: { status: 'aceptada' } }],
  ['GET', '/clinic/pets', { token: clinic }],
  ['GET', '/clinic/staff', { token: clinic }],
  ['GET', '/clinic/pets', { token: owner }],
  ['POST', '/clinic/bookings', { token: clinic, body: {} }],
  ['POST', '/clinic/urgent', { token: clinic, body: { ownerContact: 'Ana 12' } }],
  ['GET', '/my/provider', { token: clinic }],
  ['GET', '/my/services', { token: clinic }],
  ['GET', '/my/availability', { token: clinic }],
  ['PUT', '/my/availability', { token: clinic, body: [{ weekday: 1, startTime: '10:00', endTime: '09:00' }] }],
  ['PUT', '/my/availability', { token: clinic, body: { weekday: 1 } }],
  ['PUT', '/my/services/999999', { token: clinic, body: { name: 'Servicio', price: 1000, durationMin: 30, species: ['perro'] } }],
];

const out = {};
for (const [i, [method, path, opts]] of cases.entries()) {
  const who = opts?.token === owner ? ' [dueño]' : opts?.token === clinic ? ' [clínica]' : '';
  out[`${String(i + 1).padStart(2, '0')} ${method} ${path}${who}`] = clean(await call(method, path, opts));
}
console.log(JSON.stringify(out, null, 2));
console.error(`${cases.length} respuestas capturadas en ${API}`);
