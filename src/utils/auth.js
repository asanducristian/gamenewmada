import { ACCESS_CONFIG } from '../config/gameConfig';

async function sha256Hex(value) {
  const data = new TextEncoder().encode(value);
  const digest = await window.crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

export async function isPasswordValid(password) {
  const hashed = await sha256Hex(password);
  return hashed === ACCESS_CONFIG.passwordHash;
}

export function getHasAccess() {
  return sessionStorage.getItem(ACCESS_CONFIG.sessionKey) === 'granted';
}

export function grantAccess() {
  sessionStorage.setItem(ACCESS_CONFIG.sessionKey, 'granted');
}

export function clearAccess() {
  sessionStorage.removeItem(ACCESS_CONFIG.sessionKey);
}
