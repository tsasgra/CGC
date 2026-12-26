import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  ChevronDown,
  ClipboardCheck,
  Flame,
  LayoutGrid,
  Map,
  Menu,
  Moon,
  Sun,
  User,
  X,
} from 'lucide-react';
import { applyTheme, loadTheme, type ThemeMode } from '../utils/theme';
import { NotificationDropdown } from './NotificationDropdown';
import {
  fetchLiveUserBundle,
  SUPABASE_DATA_UPDATED_EVENT,
} from '../services/supabaseData';
import { ProfileModal } from './ProfileModal';
import {
  PROFILE_UPDATED_EVENT,
  loadUserProfile,
  saveUserProfile,
  type UserProfile,
} from './userProfile';
import {
  getCurrentAuthSession,
  subscribeAuthStateChange,
} from '../services/supabase';
import {
  performSignOut,
  syncSupabaseSessionToLocal,
} from '../pages/auth/authSession';

const NAV_ITEMS = [
  {
    label: 'Tổng quan',
    to: '/',
    icon: LayoutGrid,
    end: true,
  },
  {
    label: 'Lộ trình',
    to: '/roadmap',
    icon: Map,
    end: false,
  },
  {
    label: 'Môn học',
    to: '/courses',
    icon: BookOpen,
    end: false,
  },
  {
    label: 'Ôn tập',
    to: '/practice',
    icon: ClipboardCheck,
    end: false,
  },
] as const;

export function MiuLearnLogo({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M7 13.5L9.5 6.5C9.9 5.4 11.3 5.2 12 6.1L15.2 10.2C16.1 10 17 9.9 18 9.9C19 9.9 19.9 10 20.8 10.2L24 6.1C24.7 5.2 26.1 5.4 26.5 6.5L29 13.5C30.3 15.3 31 17.6 31 20.2C31 26.4 25.4 30.5 18 30.5C10.6 30.5 5 26.4 5 20.2C5 17.6 5.7 15.3 7 13.5Z"
        fill="#3B82F6"
      />
      <ellipse cx="18" cy="21" rx="9" ry="7" fill="#FFFFFF" />
      <circle cx="14.5" cy="20" r="1.5" fill="#0E1117" />
      <circle cx="21.5" cy="20" r="1.5" fill="#0E1117" />
      <path
        d="M16.2 23.2C16.8 24 17.6 24 18 23.3C18.4 24 19.2 24 19.8 23.2"
        stroke="#0E1117"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function MainLayout() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [profile, setProfile] = useState<UserProfile>(() => loadUserProfile());
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [streakCount, setStreakCount] = useState<number>(0);

  const handleToggleTheme = () => {
    const next: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    applyTheme(next);
  };

  useEffect(() => {
    const syncProfile = () => setProfile(loadUserProfile());
    const syncStreak = () => {
      void fetchLiveUserBundle().then((bundle) => {
        if (!bundle) {
          setStreakCount(0);
          return;
        }
        setStreakCount(bundle.user.current_streak);
      });
    };

    window.addEventListener(PROFILE_UPDATED_EVENT, syncProfile);
    window.addEventListener(SUPABASE_DATA_UPDATED_EVENT, syncStreak);
    window.addEventListener('storage', syncProfile);

    let active = true;
    void getCurrentAuthSession().then((session) => {
      if (!active) return;
      if (session) {
        syncSupabaseSessionToLocal(session);
        setProfile(loadUserProfile());
      }
      syncStreak();
    });

    const unsubscribe = subscribeAuthStateChange((_event, session) => {
      syncSupabaseSessionToLocal(session);
      setProfile(loadUserProfile());
      syncStreak();
    });

    return () => {
      active = false;
      unsubscribe();
      window.removeEventListener(PROFILE_UPDATED_EVENT, syncProfile);
      window.removeEventListener(SUPABASE_DATA_UPDATED_EVENT, syncStreak);
      window.removeEventListener('storage', syncProfile);
    };
  }, []);

  const closeMenus = () => {
    setMobileMenuOpen(false);
    setProfileModalOpen(false);
  };

  const handleSaveProfile = (next: UserProfile) => {
    const ok = saveUserProfile(next);
    if (ok) {
      setProfile({
        displayName: next.displayName.trim(),
        avatarUrl: next.avatarUrl,
      });
    }
    return ok;
  };

  const handleNavigateFromModal = (path: string) => {
    closeMenus();
    navigate(path);
  };

  const handleLogout = async () => {
    closeMenus();
    await performSignOut();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#0E1117] text-[#F8FAFC]">
      {/* Fixed Top Navbar */}
      <header className="sticky top-0 z-30 h-16 border-b border-white/5 bg-[#0E1117]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6">
          {/* Left: MiuLearn Brand */}
          <Link to="/" onClick={closeMenus} className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1B202C] ring-1 ring-white/5">
              <MiuLearnLogo className="h-7 w-7 shrink-0" />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-white">
              MiuLearn
            </span>
          </Link>

          {/* Center: Horizontal Navigation (3 tabs) */}
          <nav className="hidden h-full items-center gap-1 md:flex" aria-label="Điều hướng chính">
            {NAV_ITEMS.map(({ label, to, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={closeMenus}
                className={({ isActive }) =>
                  `flex h-full items-center gap-2 border-b-2 px-4 text-sm font-semibold transition-colors ${
                    isActive
                      ? 'border-blue-500 text-[#82ABFF]'
                      : 'border-transparent text-[#94A3B8] hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>

          {/* Right: Streak, Notification, Avatar (opens Hồ sơ học tập modal) */}
          <div className="hidden items-center gap-3 md:flex">
            <div
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1B202C] px-3 py-1.5 text-sm font-bold text-[#F45D32] ring-1 ring-white/5"
              title="Chuỗi ngày học"
            >
              <Flame className="h-4 w-4 fill-[#F45D32] text-[#F45D32]" />
              <span>{streakCount}</span>
            </div>

            <button
              type="button"
              onClick={handleToggleTheme}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1B202C] text-[#FCD34D] ring-1 ring-white/5 transition-colors hover:bg-[#1E2433]"
              aria-label={theme === 'dark' ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'}
              title={theme === 'dark' ? 'Chế độ sáng' : 'Chế độ tối'}
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4 text-[#3B82F6]" />
              )}
            </button>

            <NotificationDropdown />

            <button
              type="button"
              onClick={() => setProfileModalOpen(true)}
              className="flex items-center gap-1.5 rounded-full bg-[#1B202C] py-1 pr-2.5 pl-1 ring-1 ring-white/5 transition-colors hover:bg-[#1E2433]"
              aria-label="Hồ sơ học tập"
              aria-haspopup="dialog"
            >
              {profile.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile.displayName}
                  className="h-7 w-7 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#3B82F6] text-white">
                  <User className="h-4 w-4" />
                </div>
              )}
              <ChevronDown className="h-3.5 w-3.5 text-[#94A3B8]" />
            </button>
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 md:hidden">
            <div className="inline-flex items-center gap-1 rounded-full bg-[#1B202C] px-2.5 py-1 text-xs font-bold text-[#F45D32] ring-1 ring-white/5">
              <Flame className="h-3.5 w-3.5 fill-[#F45D32] text-[#F45D32]" />
              <span>{streakCount}</span>
            </div>

            <button
              type="button"
              onClick={handleToggleTheme}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1B202C] text-[#FCD34D] ring-1 ring-white/5"
              aria-label={theme === 'dark' ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'}
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4 text-[#3B82F6]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setProfileModalOpen(true);
              }}
              aria-label="Hồ sơ học tập"
              className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-[#3B82F6] text-white ring-1 ring-white/10"
            >
              {profile.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile.displayName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <User className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="rounded-xl p-2 text-[#94A3B8] hover:bg-white/5 hover:text-white"
              aria-label={mobileMenuOpen ? 'Đóng menu' : 'Mở menu'}
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Navigation */}
        {mobileMenuOpen && (
          <div className="border-t border-white/5 bg-[#1B202C] px-4 py-3 md:hidden">
            <nav className="space-y-1">
              {NAV_ITEMS.map(({ label, to, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={closeMenus}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                      isActive
                        ? 'bg-[#3B82F6] text-white'
                        : 'text-[#94A3B8] hover:bg-white/5 hover:text-white'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        <Outlet />
      </main>

      {/* Profile Modal (Avatar, Display Name, Quick Links, Logout) */}
      {profileModalOpen && (
        <ProfileModal
          open={profileModalOpen}
          profile={profile}
          onClose={() => setProfileModalOpen(false)}
          onSaveProfile={handleSaveProfile}
          onNavigate={handleNavigateFromModal}
          onLogout={() => void handleLogout()}
        />
      )}
    </div>
  );
}

export default MainLayout;
