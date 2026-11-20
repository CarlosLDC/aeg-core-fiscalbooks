import { clearUserProfile } from '@/lib/auth-profile';
import { clearStoredToken } from '@/lib/auth-storage';
import { FISCAL_BOOK_RETURN_STORAGE_KEY } from '@/lib/fiscal-book-return-state';
import { clearLastActivity } from '@/lib/inactivity-session';
import { getSafeRedirectPath } from '@/lib/safe-redirect';
import { SEARCH_RETURN_STORAGE_KEY } from '@/lib/search-return-state';
import { clearSessionCookie } from '@/lib/session-cookie';

export function clearSession() {
  clearStoredToken();
  clearUserProfile();
  clearSessionCookie();
  clearLastActivity();
  if (typeof window !== 'undefined') {
    try {
      sessionStorage.removeItem(SEARCH_RETURN_STORAGE_KEY);
      sessionStorage.removeItem(FISCAL_BOOK_RETURN_STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }
}

export function redirectToLoginAfterExpired() {
  if (typeof window === 'undefined') return;
  clearSession();
  const redirect = encodeURIComponent(
    window.location.pathname + window.location.search,
  );
  window.location.href = `/login?redirect=${redirect}`;
}

export function redirectToLoginWithPath(path: string) {
  if (typeof window === 'undefined') return;
  const safe = getSafeRedirectPath(path);
  window.location.href = `/login?redirect=${encodeURIComponent(safe)}`;
}
