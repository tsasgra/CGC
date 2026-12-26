import { Link } from 'react-router-dom';
import welcomeMascot from '../assets/welcome.webp';

interface AuthCardHeaderProps {
  activeTab: 'login' | 'register';
}

export function AuthCardHeader({ activeTab }: AuthCardHeaderProps) {
  return (
    <div className="mb-5">
      <div className="-mt-14 mb-2 flex justify-center sm:-mt-16">
        <img
          src={welcomeMascot}
          alt="MiuLearn mascot đội mũ tốt nghiệp"
          className="h-20 w-auto select-none drop-shadow-[0_10px_20px_rgba(59,130,246,0.28)]"
        />
      </div>

      <div
        role="tablist"
        aria-label="Chuyển đổi Đăng nhập và Đăng ký"
        className="grid grid-cols-2 gap-1 rounded-2xl border border-white/10 bg-[#0E1117] p-1"
      >
        <Link
          to="/login"
          role="tab"
          aria-selected={activeTab === 'login'}
          className={`flex items-center justify-center rounded-xl py-2.5 text-sm font-bold transition-colors ${
            activeTab === 'login'
              ? 'bg-[#3B82F6] text-white shadow-sm'
              : 'text-[#94A3B8] hover:text-white'
          }`}
        >
          Đăng nhập
        </Link>
        <Link
          to="/register"
          role="tab"
          aria-selected={activeTab === 'register'}
          className={`flex items-center justify-center rounded-xl py-2.5 text-sm font-bold transition-colors ${
            activeTab === 'register'
              ? 'bg-[#3B82F6] text-white shadow-sm'
              : 'text-[#94A3B8] hover:text-white'
          }`}
        >
          Đăng ký
        </Link>
      </div>
    </div>
  );
}
