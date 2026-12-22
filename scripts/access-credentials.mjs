import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { SignJWT, jwtVerify } from 'jose';

const derive = promisify(scrypt);
const scryptOptions = { N: 2 ** 17, r: 8, p: 1, maxmem: 192 * 1024 * 1024 };
const issuer = 'amarsdk-access';
export const sessionSeconds = 7 * 24 * 60 * 60;
export const maxPasswordBytes = 1024;
export const sessionCookie = 'sdk_access';

export function limitedAccess(env = process.env) {
  const flag = (env.LIMITED_ACCESS ?? env.LIMITED_ACESS ?? 'false').trim().toLowerCase();
  if (flag === 'true') return true;
  if (flag === 'false' || flag === '') return false;
  throw new Error('LIMITED_ACCESS deve essere true o false.');
}

export function readCredentials(env = process.env) {
  const hash = /^scrypt-v1:([a-f0-9]{32}):([a-f0-9]{64})$/.exec(env.LIMITED_ACCESS_PASSWORD_HASH ?? '');
  const secret = env.LIMITED_ACCESS_SESSION_SECRET ?? '';
  if (!hash || !/^[a-f0-9]{64}$/.test(secret)) {
    throw new Error('Configurare LIMITED_ACCESS_PASSWORD_HASH e LIMITED_ACCESS_SESSION_SECRET.');
  }
  return {
    salt: Buffer.from(hash[1], 'hex'),
    digest: Buffer.from(hash[2], 'hex'),
    key: Buffer.from(secret, 'hex'),
  };
}

export async function makeCredentials(password) {
  if (!password || Buffer.byteLength(password) > maxPasswordBytes) {
    throw new Error('La password deve essere di 1–1024 byte.');
  }
  const salt = randomBytes(16);
  const digest = await derive(password, salt, 32, scryptOptions);
  return {
    LIMITED_ACCESS_PASSWORD_HASH: `scrypt-v1:${salt.toString('hex')}:${digest.toString('hex')}`,
    LIMITED_ACCESS_SESSION_SECRET: randomBytes(32).toString('hex'),
  };
}

export async function checkPassword(password, { salt, digest }) {
  if (!password || Buffer.byteLength(password) > maxPasswordBytes) return false;
  return timingSafeEqual(await derive(password, salt, digest.length, scryptOptions), digest);
}

export function issueSession({ key }, audience) {
  return new SignJWT({})
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuer(issuer)
    .setAudience(audience)
    .setIssuedAt()
    .setExpirationTime(`${sessionSeconds}s`)
    .sign(key);
}

export async function validSession(token, { key }, audience) {
  if (!token || token.length > 1024) return false;
  try {
    await jwtVerify(token, key, {
      algorithms: ['HS256'],
      issuer,
      audience,
      requiredClaims: ['iat', 'exp'],
      maxTokenAge: sessionSeconds,
    });
    return true;
  } catch {
    return false;
  }
}
