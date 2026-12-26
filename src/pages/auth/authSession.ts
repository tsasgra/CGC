import type { Session, User } from '@supabase/supabase-js';
import {
  clearLocalAuthState,
  loadUserProfile,
  saveUserProfile,
} from '../../layouts/userProfile';
import { signOutAuth } from '../../services/supabase';

export const AUTH_SESSION_STORAGE_KEY = 'miulearn.auth.session.v1';
export const AUTH_SESSION_UPDATED_EVENT = 'miulearn:auth-session-updated';

export interface StoredAuthSession {
  userId: string;
  email: string;
  fullName: string;
  username: string;
  provider: 'supabase' | 'demo';
  signedInAt: string;
}

export function extractUserDisplayName(user: User): string {
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  if (typeof meta.full_name === 'string' && meta.full_name.trim()) {
    return meta.full_name.trim();
  }
  const last = typeof meta.last_name === 'string' ? meta.last_name.trim() : '';
  const first = typeof meta.first_name === 'string' ? meta.first_name.trim() : '';
  const combined = `${last} ${first}`.trim();
  if (combined) return combined;
  if (typeof meta.name === 'string' && meta.name.trim()) {
    return meta.name.trim();
  }
  if (user.email) return user.email.split('@')[0];
  return 'Bạn học';
}

export function readStoredAuthSession(): StoredAuthSession | null {
  try {
    const raw = localStorage.getItem(AUTH_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredAuthSession> | null;
    if (!parsed?.userId || !parsed.email) return null;
    return {
      userId: parsed.userId,
      email: parsed.email,
      fullName: parsed.fullName || parsed.email.split('@')[0],
      username: parsed.username || '',
      provider: parsed.provider === 'demo' ? 'demo' : 'supabase',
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

export function syncSupabaseSessionToLocal(session: Session | null): StoredAuthSession | null {
  if (!session?.user) {
    const current = readStoredAuthSession();
    // Keep explicit demo session untouched if user chose demo without Supabase
    if (current?.provider === 'demo') return current;
    writeStoredAuthSession(null);
    return null;
  }

  const user = session.user;
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const fullName = extractUserDisplayName(user);
  const username = typeof meta.username === 'string' ? meta.username : '';

  const stored: StoredAuthSession = {
    userId: user.id,
    email: user.email ?? '',
    fullName,
    username,
    provider: 'supabase',
    signedInAt: user.last_sign_in_at ?? new Date().toISOString(),
  };

  writeStoredAuthSession(stored);

  const existingProfile = loadUserProfile();
  saveUserProfile({
    displayName: fullName,
    avatarUrl: existingProfile.avatarUrl,
  });

  return stored;
}

export function startDemoAuthSession(): StoredAuthSession {
  const existingProfile = loadUserProfile();
  const displayName = existingProfile.displayName || 'Minh Anh';
  const demo: StoredAuthSession = {
    userId: 'demo-minh-anh',
    email: 'demo@miulearn.local',
    fullName: displayName,
    username: 'minhanh',
    provider: 'demo',
    signedInAt: new Date().toISOString(),
  };
  writeStoredAuthSession(demo);
  saveUserProfile({
    displayName,
    avatarUrl: existingProfile.avatarUrl,
  });
  return demo;
}

export async function performSignOut(): Promise<void> {
  await signOutAuth();
  clearLocalAuthState();
  writeStoredAuthSession(null);
}
