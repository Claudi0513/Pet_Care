// Casos de uso de autenticación: registro, inicio de sesión y perfil.
import bcrypt from 'bcryptjs';
import { withTransaction } from '../db.js';
import * as providers from '../repositories/providerRepository.js';
import * as staff from '../repositories/staffRepository.js';
import * as users from '../repositories/userRepository.js';
import { HttpError, signToken } from '../utils.js';
import { parseLogin, parseRegistration } from '../validators/authValidator.js';

export async function register(body) {
  const data = parseRegistration(body);
  if (await users.emailExists(data.email)) throw new HttpError(409, 'Ya existe una cuenta con ese correo');

  const passwordHash = await bcrypt.hash(data.password, 10);
  const userId = await withTransaction(async (db) => {
    const id = await users.insert(db, { ...data, passwordHash });
    if (data.role === 'proveedor') {
      // Todo negocio nace con un profesional: su administrador.
      const providerId = await providers.insert(db, id, data);
      await staff.insert(db, providerId, { name: data.name, specialty: 'Administración' });
    }
    return id;
  });

  const user = await users.findProfile(userId);
  return { token: signToken(user), user };
}

export async function login(body) {
  const { email, password } = parseLogin(body);
  const account = await users.findCredentials(email);
  const ok = account && (await bcrypt.compare(password, account.password_hash));
  if (!ok) throw new HttpError(401, 'El correo o la contraseña no son correctos.');

  const user = await users.findProfile(account.id);
  return { token: signToken(user), user };
}

export const profile = (userId) => users.findProfile(userId);
