import {
  authApi,
  courseApi,
  getAccessToken,
  resolveBackendAssetUrl,
  setAccessToken,
  userApi,
  type BackendUser,
} from '../../services/api';
import {
  clearLocalAuthState,
  loadUserProfile,
  saveUserProfile,
} from '../../layouts/userProfile';

export const AUTH_SESSION_STORAGE_KEY = 'miulearn.auth.session.v1';
export const AUTH_SESSION_UPDATED_EVENT = 'miulearn:auth-session-updated';

export interface StoredAuthSession {
  userId: string;
  email: string;
  fullName: string;
  username: string;
  onboardingCompleted: boolean;
  provider: 'backend' | 'demo';
  signedInAt: string;
}

export function readStoredAuthSession(): StoredAuthSession | null {
  try {
    const raw = localStorage.getItem(AUTH_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredAuthSession> | null;
    if (!parsed?.userId) return null;
    return {
      userId: parsed.userId,
      email: parsed.email || '',
      fullName: parsed.fullName || parsed.username || 'Bạn học',
      username: parsed.username || '',
      onboardingCompleted: Boolean(parsed.onboardingCompleted),
      provider: parsed.provider === 'demo' ? 'demo' : 'backend',
      signedInAt: parsed.signedInAt || new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function writeStoredAuthSession(session: StoredAuthSession | null): void {
  try {
    if (!session) {
      localStorage.removeItem(AUTH_SESSION_STORAGE_KEY);
    } else {
      localStorage.setItem(AUTH_SESSION_STORAGE_KEY, JSON.stringify(session));
    }
  } catch {
    // Ignore storage errors
  }

  window.dispatchEvent(
    new CustomEvent<StoredAuthSession | null>(AUTH_SESSION_UPDATED_EVENT, {
      detail: session,
    }),
  );
}

export function syncBackendUserToLocal(
  user: BackendUser,
  accessToken?: string,
  provider: 'backend' | 'demo' = 'backend',
): StoredAuthSession {
  if (accessToken) {
    setAccessToken(accessToken);
  }

  const displayName =
    user.displayName?.trim() ||
    `${user.lastName || ''} ${user.firstName || ''}`.trim() ||
    user.username ||
    user.email.split('@')[0] ||
    'Bạn học';

  const stored: StoredAuthSession = {
    userId: user.id,
    email: user.email,
    fullName: displayName,
    username: user.username,
    onboardingCompleted: Boolean(user.onboardingCompleted),
    provider,
    signedInAt: new Date().toISOString(),
  };

  writeStoredAuthSession(stored);

  const existingProfile = loadUserProfile();
  saveUserProfile({
    displayName,
    avatarUrl:
      user.avatarUrl !== undefined
        ? resolveBackendAssetUrl(user.avatarUrl)
        : existingProfile.avatarUrl,
  });

  return stored;
}

/**
 * Verifies or restores the current session with Express Backend (via stored JWT or HttpOnly refresh cookie).
 */
export async function hydrateAuthSession(): Promise<StoredAuthSession | null> {
  try {
    if (!getAccessToken()) {
      const refreshed = await authApi.refresh();
      if (!refreshed) {
        return null;
      }
    }
    const me = await userApi.getMe();
    const prev = readStoredAuthSession();
    return syncBackendUserToLocal(me, undefined, prev?.provider === 'demo' ? 'demo' : 'backend');
  } catch {
    setAccessToken(null);
    writeStoredAuthSession(null);
    return null;
  }
}

/**
 * Starts a real Backend guest demo session via POST /api/courses/demo (creates a seeded Giải tích 1 course).
 */
export async function startBackendDemoSession(): Promise<{
  session: StoredAuthSession;
  courseId: string;
}> {
  // Clear previous token so backend creates a fresh guest demo account cleanly
  setAccessToken(null);
  const demoRes = await courseApi.createDemo();
  if (demoRes.demoSessionToken) {
    setAccessToken(demoRes.demoSessionToken);
  }
  const me = await userApi.getMe();
  const session = syncBackendUserToLocal(me, demoRes.demoSessionToken, 'demo');
  return {
    session,
    courseId: demoRes.course.id,
  };
}

export async function performSignOut(): Promise<void> {
  try {
    await authApi.logout();
  } catch {
    // Ignore logout API errors (e.g., already expired)
  }
  setAccessToken(null);
  clearLocalAuthState();
  writeStoredAuthSession(null);
}
