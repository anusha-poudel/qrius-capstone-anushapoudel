import { createHmac } from 'crypto';
const SECRET = process.env.JWT_SECRET || 'dai-hire-me-capstone-secret-2026';
function encode(data: object) {
  return Buffer.from(JSON.stringify(data)).toString('base64url');
}
export function nowInSeconds() {
  return Math.floor(Date.now() / 1000);
}
export function signToken(payload: object) {
  const unsigned = `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(payload)}`;
  const signature = createHmac('sha256', SECRET).update(unsigned).digest('base64url');
  return `${unsigned}.${signature}`;
}