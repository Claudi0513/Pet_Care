// Validación de los datos de registro e inicio de sesión. No consulta la base de datos.
import { CATEGORIES, HttpError, LOCALITIES, assertValid, isEmail, str } from '../utils.js';

const ROLES = ['dueno', 'proveedor'];

const weakPassword = (p) => p.length < 8 || !/\d/.test(p) || !/[a-zA-Z]/.test(p);

function businessErrors(d) {
  return {
    businessName: d.businessName.length < 3 && 'Escriba el nombre del negocio',
    category: !CATEGORIES.includes(d.category) && 'Seleccione una categoría',
    locality: !LOCALITIES.includes(d.locality) && 'Seleccione una localidad',
    neighborhood: d.neighborhood.length < 3 && 'Escriba el barrio',
  };
}

export function parseRegistration(b = {}) {
  const data = {
    name: str(b.name),
    email: str(b.email).toLowerCase(),
    password: typeof b.password === 'string' ? b.password : '',
    phone: str(b.phone).replace(/\D/g, ''),
    document: str(b.document).replace(/\D/g, ''),
    role: ROLES.includes(b.role) ? b.role : '',
    businessName: str(b.businessName),
    category: str(b.category),
    locality: str(b.locality),
    neighborhood: str(b.neighborhood),
    address: str(b.address),
  };
  assertValid({
    name: data.name.length < 3 && 'Escriba su nombre completo',
    email: !isEmail(data.email) && 'Correo electrónico no válido',
    document: (data.document.length < 6 || data.document.length > 12) && 'Escriba un documento válido',
    phone: data.phone.length !== 10 && 'El celular debe tener 10 dígitos',
    password: weakPassword(data.password) && 'Mínimo 8 caracteres, con letras y números',
    role: !data.role && 'Seleccione si es dueño o proveedor',
    consent: b.consent !== true && 'Debe autorizar el tratamiento de datos personales',
    ...(data.role === 'proveedor' ? businessErrors(data) : {}),
  });
  return data;
}

export function parseLogin(b = {}) {
  const email = str(b.email).toLowerCase();
  const password = typeof b.password === 'string' ? b.password : '';
  if (!email || !password) throw new HttpError(400, 'Escriba su correo y contraseña');
  return { email, password };
}
