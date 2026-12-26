import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  BookOpen,
  LayoutGrid,
  LogIn,
  Map,
  Menu,
  UserPlus,
  X,
} from 'lucide-react';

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
] as const;

function MiuLearnLogo({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Cat ears + rounded head */}
      <path
        d="M7 13.5L9.5 6.5C9.9 5.4 11.3 5.2 12 6.1L15.2 10.2C16.1 10 17 9.9 18 9.9C19 9.9 19.9 10 20.8 10.2L24 6.1C24.7 5.2 26.1 5.4 26.5 6.5L29 13.5C30.3 15.3 31 17.6 31 20.2C31 26.4 25.4 30.5 18 30.5C10.6 30.5 5 26.4 5 20.2C5 17.6 5.7 15.3 7 13.5Z"
        fill="#3B82F6"
      />
      {/* Inner white face */}
      <ellipse cx="18" cy="21" rx="9" ry="7" fill="#FFFFFF" />
      {/* Eyes */}
      <circle cx="14.5" cy="20" r="1.5" fill="#0B0D14" />
      <circle cx="21.5" cy="20" r="1.5" fill="#0B0D14" />
      {/* Cute cat mouth */}
      <path
        d="M16.2 23.2C16.8 24 17.6 24 18 23.3C18.4 24 19.2 24 19.8 23.2"
        stroke="#0B0D14"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function MainLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <div className="flex min-h-screen flex-col bg-[#0B0D14] text-[#F8FAFC]">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-[#1F2433] bg-[#0B0D14]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Brand: MiuLearn */}
          <Link to="/" onClick={closeMenu} className="flex items-center gap-2.5">
            <MiuLearnLogo className="h-8 w-8 shrink-0" />
            <span className="text-lg font-bold tracking-tight text-[#F8FAFC]">
              MiuLearn
            </span>
          </Link>

          {/* Center Navigation (3 modules: Tổng quan, Lộ trình, Môn học) */}
          <nav className="hidden h-full items-center gap-2 md:flex">
            {NAV_ITEMS.map(({ label, to, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `relative flex h-full items-center gap-2 px-4 text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-[#60A5FA]'
                      : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{label}</span>
                    {isActive && (
                      <span className="absolute right-3 bottom-0 left-3 h-0.5 rounded-full bg-[#3B82F6]" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Right Quick Auth Test Links (Desktop) */}
          <div className="hidden items-center gap-2 md:flex">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#1F2433] bg-[#12151E] px-3 py-1.5 text-xs font-medium text-[#94A3B8] transition-colors hover:bg-white/5 hover:text-[#F8FAFC]"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Đăng nhập</span>
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#1F2433] bg-[#12151E] px-3 py-1.5 text-xs font-medium text-[#94A3B8] transition-colors hover:bg-white/5 hover:text-[#F8FAFC]"
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>Đăng ký</span>
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="rounded-lg p-2 text-[#94A3B8] hover:bg-white/5 hover:text-[#F8FAFC] md:hidden"
            aria-label={mobileMenuOpen ? 'Đóng menu' : 'Mở menu'}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>

        {/* Mobile Dropdown Navigation */}
        {mobileMenuOpen && (
          <div className="border-t border-[#1F2433] bg-[#12151E] px-4 py-3 md:hidden">
            <nav className="space-y-1">
              {NAV_ITEMS.map(({ label, to, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-blue-600 text-white'
                        : 'text-[#94A3B8] hover:bg-white/5 hover:text-[#F8FAFC]'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>

            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[#1F2433] pt-3">
              <Link
                to="/login"
                onClick={closeMenu}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-[#1F2433] bg-[#0B0D14] px-2.5 py-2 text-xs font-medium text-[#94A3B8] transition-colors hover:bg-white/5 hover:text-[#F8FAFC]"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Đăng nhập</span>
              </Link>
              <Link
                to="/register"
                onClick={closeMenu}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-[#1F2433] bg-[#0B0D14] px-2.5 py-2 text-xs font-medium text-[#94A3B8] transition-colors hover:bg-white/5 hover:text-[#F8FAFC]"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>Đăng ký</span>
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  );
}

export default MainLayout;
