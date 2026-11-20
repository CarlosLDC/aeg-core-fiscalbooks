import { describe, expect, it } from 'vitest';
import { getSafeRedirectPath } from '@/lib/safe-redirect';

describe('getSafeRedirectPath', () => {
  it('allows relative internal paths with query and hash', () => {
    expect(getSafeRedirectPath('/fiscal-book/42?tab=info#top')).toBe(
      '/fiscal-book/42?tab=info#top',
    );
    expect(getSafeRedirectPath('/')).toBe('/');
  });

  it('rejects auth endpoints to avoid redirect loops', () => {
    expect(getSafeRedirectPath('/login')).toBe('/');
    expect(getSafeRedirectPath('/login?redirect=/')).toBe('/');
    expect(getSafeRedirectPath('/auth/handoff')).toBe('/');
    expect(getSafeRedirectPath('/auth/handoff?next=/')).toBe('/');
  });

  it('rejects external URLs, backslashes, and WHATWG-stripped control characters', () => {
    expect(getSafeRedirectPath('//evil.example')).toBe('/');
    expect(getSafeRedirectPath('/\\evil.example')).toBe('/');
    expect(getSafeRedirectPath('/\t/evil.example')).toBe('/');
    expect(getSafeRedirectPath('/\n/evil.example')).toBe('/');
    expect(getSafeRedirectPath('/\r/evil.example')).toBe('/');
    expect(getSafeRedirectPath('https://evil.example')).toBe('/');
    expect(getSafeRedirectPath('javascript:alert(1)')).toBe('/');
  });
});
