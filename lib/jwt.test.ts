import { describe, expect, it } from 'vitest';
import { getRoleFromToken, isTokenExpired } from '@/lib/jwt';

function tokenWithPayload(payloadObj: Record<string, unknown>): string {
  const header = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(JSON.stringify(payloadObj)).toString('base64url');
  return `${header}.${payload}.sig`;
}

describe('jwt role normalization', () => {
  it('keeps DISTRIBUTOR as its own role', () => {
    expect(getRoleFromToken(tokenWithPayload({ role: 'DISTRIBUTOR' }))).toBe('DISTRIBUTOR');
    expect(getRoleFromToken(tokenWithPayload({ role: 'DISTRIBUIDORA' }))).toBe('DISTRIBUTOR');
  });

  it('maps legacy SERVICE_CENTER to TECHNICIAN', () => {
    expect(getRoleFromToken(tokenWithPayload({ role: 'SERVICE_CENTER' }))).toBe('TECHNICIAN');
  });
});

describe('isTokenExpired (fail-closed)', () => {
  it('treats malformed tokens or tokens missing exp as expired', () => {
    expect(isTokenExpired('not-a-jwt')).toBe(true);
    expect(isTokenExpired(tokenWithPayload({ role: 'ADMIN' }))).toBe(true);
    expect(isTokenExpired(tokenWithPayload({ exp: '9999999999' }))).toBe(true);
  });

  it('detects past vs future numeric exp', () => {
    const past = Math.floor(Date.now() / 1000) - 60;
    const future = Math.floor(Date.now() / 1000) + 3600;
    expect(isTokenExpired(tokenWithPayload({ exp: past }))).toBe(true);
    expect(isTokenExpired(tokenWithPayload({ exp: future }))).toBe(false);
  });
});
