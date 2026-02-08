import { SignJWT, jwtVerify } from 'jose';

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'emma-swim-tracker-secret-key-2024-production'
);

// Default password: swimfast2024
const DEFAULT_PASSWORD = 'swimfast2024';

export async function createToken(username) {
  return new SignJWT({ username })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('7d')
    .sign(SECRET);
}

export async function verifyToken(token) {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    return payload;
  } catch {
    return null;
  }
}

export function checkPassword(password) {
  return password === DEFAULT_PASSWORD;
}
