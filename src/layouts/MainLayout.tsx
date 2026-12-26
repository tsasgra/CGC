import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  BookOpen,
  LayoutDashboard,
  LogIn,
  Menu,
  Route,
  UserPlus,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  {
    label: 'Tổng quan',
    to: '/',
    icon: LayoutDashboard,
    end: true,
  },
  {
    label: 'Lộ trình học',
    to: '/roadmap',
    icon: Route,
    end: false,
  },
  {
    label: 'Các môn học',
    to: '/courses',
    icon: BookOpen,
    end: false,
  },
] as const;

export function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="flex min-h-screen bg-[#0B0D14] text-[#F8FAFC]">
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-xs lg:hidden"
          onClick={closeSidebar}
          aria-hidden="true"
        />
      )}

      {/* Fixed Left Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-[#1F2433] bg-[#12151E] transition-transform duration-200 ease-out lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Sidebar Header / Brand */}
        <div className="flex h-16 items-center justify-between border-b border-[#1F2433] px-5">
          <Link
            to="/"
            onClick={closeSidebar}
            className="flex items-center gap-3"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
              <Route className="h-5 w-5" />
            </div>
            <span className="text-base font-bold tracking-tight text-[#F8FAFC]">
              StudyRoadmap
            </span>
          </Link>

          <button
            type="button"
            onClick={closeSidebar}
            className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-white/5 hover:text-[#F8FAFC] lg:hidden"
            aria-label="Đóng menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 overflow-y-auto px-3 py-5">
          <p className="mb-2 px-3 text-xs font-semibold tracking-wider text-[#94A3B8] uppercase">
            HỌC TẬP
          </p>
          <ul className="space-y-1">
            {NAV_ITEMS.map(({ label, to, icon: Icon, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  onClick={closeSidebar}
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
              </li>
            ))}
          </ul>
        </nav>

        {/* Sidebar Footer (Quick Auth Test Links) */}
        <div className="border-t border-[#1F2433] p-3">
          <div className="grid grid-cols-2 gap-2">
            <Link
              to="/login"
              onClick={closeSidebar}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-[#1F2433] bg-[#0B0D14] px-2.5 py-2 text-xs font-medium text-[#94A3B8] transition-colors hover:bg-white/5 hover:text-[#F8FAFC]"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Đăng nhập</span>
            </Link>
            <Link
              to="/register"
              onClick={closeSidebar}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-[#1F2433] bg-[#0B0D14] px-2.5 py-2 text-xs font-medium text-[#94A3B8] transition-colors hover:bg-white/5 hover:text-[#F8FAFC]"
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>Đăng ký</span>
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-h-screen flex-1 flex-col lg:pl-64">
        {/* Mobile Header */}
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-[#1F2433] bg-[#12151E]/95 px-4 backdrop-blur-xs lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg p-2 text-[#94A3B8] hover:bg-white/5 hover:text-[#F8FAFC]"
            aria-label="Mở menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Route className="h-4 w-4" />
            </div>
            <span className="text-sm font-bold text-[#F8FAFC]">
              StudyRoadmap
            </span>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default MainLayout;
