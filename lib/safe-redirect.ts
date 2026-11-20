const DEFAULT_PATH = '/';
const BLOCKED_AUTH_PREFIXES = ['/login', '/auth/handoff'];

export function getSafeRedirectPath(
  raw: string | null | undefined,
  fallback = DEFAULT_PATH,
): string {
  if (!raw) return fallback;

  const trimmed = raw.trim();
  if (!trimmed || /[\u0000-\u001F\u007F\\]/.test(trimmed)) {
    return fallback;
  }

  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.includes('://')) {
    return fallback;
  }

  try {
    const parsed = new URL(trimmed, 'https://internal.invalid');
    if (
      parsed.origin !== 'https://internal.invalid' ||
      !parsed.pathname.startsWith('/') ||
      parsed.pathname.startsWith('//')
    ) {
      return fallback;
    }

    if (
      BLOCKED_AUTH_PREFIXES.some(
        (prefix) =>
          parsed.pathname === prefix || parsed.pathname.startsWith(`${prefix}/`),
      )
    ) {
      return fallback;
    }

    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return fallback;
  }
}
