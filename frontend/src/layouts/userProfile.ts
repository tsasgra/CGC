export interface UserProfile {
  displayName: string;
  avatarUrl: string | null;
}

export const PROFILE_STORAGE_KEY = 'miulearn.profile.v1';
export const PROFILE_UPDATED_EVENT = 'miulearn:profile-updated';
const DASHBOARD_STORAGE_KEY = 'miulearn.dashboard.v1';
const AUTH_SESSION_KEY = 'miulearn.auth.session.v1';

export const DEFAULT_USER_PROFILE: UserProfile = {
  displayName: 'Minh Anh',
  avatarUrl: null,
};

export function loadUserProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UserProfile> | null;
      if (parsed && typeof parsed.displayName === 'string' && parsed.displayName.trim()) {
        return {
          displayName: parsed.displayName.trim(),
          avatarUrl: typeof parsed.avatarUrl === 'string' && parsed.avatarUrl ? parsed.avatarUrl : null,
        };
      }
    }
    // Fallback to studentName stored in dashboard state if available
    const dashRaw = localStorage.getItem(DASHBOARD_STORAGE_KEY);
    if (dashRaw) {
      const dashParsed = JSON.parse(dashRaw) as { studentName?: unknown } | null;
      if (dashParsed && typeof dashParsed.studentName === 'string' && dashParsed.studentName.trim()) {
        return {
          displayName: dashParsed.studentName.trim(),
          avatarUrl: null,
        };
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return DEFAULT_USER_PROFILE;
}

export function saveUserProfile(profile: UserProfile): boolean {
  const normalized: UserProfile = {
    displayName: profile.displayName.trim() || DEFAULT_USER_PROFILE.displayName,
    avatarUrl: profile.avatarUrl || null,
  };

  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(normalized));

    // Also keep dashboard localStorage studentName in sync
    const dashRaw = localStorage.getItem(DASHBOARD_STORAGE_KEY);
    if (dashRaw) {
      const dashParsed = JSON.parse(dashRaw) as Record<string, unknown> | null;
      if (dashParsed && typeof dashParsed === 'object') {
        dashParsed.studentName = normalized.displayName;
        localStorage.setItem(DASHBOARD_STORAGE_KEY, JSON.stringify(dashParsed));
      }
    }
  } catch {
    return false;
  }

  window.dispatchEvent(
    new CustomEvent<UserProfile>(PROFILE_UPDATED_EVENT, { detail: normalized }),
  );
  return true;
}

export function getEnrolledCourseCount(): number {
  try {
    const dashRaw = localStorage.getItem(DASHBOARD_STORAGE_KEY);
    if (dashRaw) {
      const parsed = JSON.parse(dashRaw) as { courses?: unknown } | null;
      if (parsed && Array.isArray(parsed.courses)) {
        return parsed.courses.length;
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return 3;
}

export function clearLocalAuthState(): void {
  try {
    localStorage.removeItem(AUTH_SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
}
