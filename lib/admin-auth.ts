// Simple password-based admin authentication via environment variable
// NO NextAuth - just a simple password gate

import { cookies } from 'next/headers';

const ADMIN_COOKIE_NAME = 'pulse_admin_auth';
const COOKIE_MAX_AGE = 60 * 60 * 24; // 24 hours

export function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || 'admin123';
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const authCookie = cookieStore.get(ADMIN_COOKIE_NAME);
  return authCookie?.value === 'authenticated';
}

export function validatePassword(password: string): boolean {
  return password === getAdminPassword();
}

export { ADMIN_COOKIE_NAME, COOKIE_MAX_AGE };
