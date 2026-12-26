import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Bell,
  Brain,
  CalendarClock,
  CheckCheck,
  CheckCircle2,
  Flame,
  Sparkles,
  Trophy,
} from 'lucide-react';
import {
  fetchLiveUserBundle,
  markAllNotificationsReadInSupabase,
  markNotificationReadInSupabase,
  SUPABASE_DATA_UPDATED_EVENT,
  type DbNotificationRow,
} from '../services/supabaseData';

function formatTimeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.max(1, Math.floor(diffMs / 60000));
  if (mins < 60) return `${mins} phút trước`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} giờ trước`;
  const days = Math.floor(hours / 24);
  return `${days} ngày trước`;
}

function getKindMeta(kind: string) {
  switch (kind) {
    case 'streak-risk':
      return {
        icon: Flame,
        badge: 'Gãy chuỗi',
        iconBox: 'bg-[#F45D32]/15 text-[#F45D32]',
        badgeClass: 'bg-[#F45D32]/15 text-[#F45D32]',
      };
    case 'streak-milestone':
      return {
        icon: Trophy,
        badge: 'Mốc chuỗi',
        iconBox: 'bg-[#FCD34D]/20 text-[#D97706]',
        badgeClass: 'bg-[#FCD34D]/20 text-[#D97706]',
      };
    case 'exam-soon':
      return {
        icon: CalendarClock,
        badge: 'Sắp thi',
        iconBox: 'bg-[#3B82F6]/15 text-[#3B82F6]',
        badgeClass: 'bg-[#3B82F6]/15 text-[#3B82F6]',
      };
    case 'forgot-review':
      return {
        icon: Brain,
        badge: 'Quên bài',
        iconBox: 'bg-[#9B6BFF]/15 text-[#9B6BFF]',
        badgeClass: 'bg-[#9B6BFF]/15 text-[#9B6BFF]',
      };
    case 'makeup-added':
      return {
        icon: CheckCircle2,
        badge: 'Đã bổ sung',
        iconBox: 'bg-[#2EC492]/15 text-[#2EC492]',
        badgeClass: 'bg-[#2EC492]/15 text-[#2EC492]',
      };
    case 'ai-ready':
      return {
        icon: Sparkles,
        badge: 'Mới cập nhật',
        iconBox: 'bg-[#4A78FF]/15 text-[#4A78FF]',
        badgeClass: 'bg-[#4A78FF]/15 text-[#4A78FF]',
      };
    default:
      return {
        icon: AlertTriangle,
        badge: 'Thông báo',
        iconBox: 'bg-white/10 text-[#94A3B8]',
        badgeClass: 'bg-white/10 text-[#94A3B8]',
      };
  }
}

export function NotificationDropdown() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [items, setItems] = useState<DbNotificationRow[]>([]);

  useEffect(() => {
    const sync = () => {
      void fetchLiveUserBundle().then((bundle) => {
        setItems(bundle?.notifications ?? []);
      });
    };
    sync();
    window.addEventListener(SUPABASE_DATA_UPDATED_EVENT, sync);
    return () => window.removeEventListener(SUPABASE_DATA_UPDATED_EVENT, sync);
  }, []);

  const unreadCount = items.filter((n) => !n.is_read).length;
  const visibleItems =
    filter === 'unread' ? items.filter((n) => !n.is_read) : items;

  const handleMarkAllRead = () => {
    setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
    void markAllNotificationsReadInSupabase();
  };

  const handleClickNotification = (notif: DbNotificationRow) => {
    setItems((prev) =>
      prev.map((n) => (n.id === notif.id ? { ...n, is_read: true } : n))
    );
    void markNotificationReadInSupabase(notif.id);
    setOpen(false);
    navigate(notif.target_path || '/roadmap');
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="relative flex h-9 w-9 items-center justify-center rounded-full bg-[#1B202C] text-[#94A3B8] ring-1 ring-white/5 transition-colors hover:bg-[#1E2433] hover:text-white"
        aria-label="Thông báo"
        aria-expanded={open}
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-[#F45D32] px-1 text-[10px] font-extrabold text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-30"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />

          <div className="absolute right-0 z-40 mt-2.5 w-[350px] max-w-[92vw] overflow-hidden rounded-3xl border border-white/10 bg-[#1B202C] shadow-2xl sm:w-[390px]">
            <div className="flex items-center justify-between gap-2 border-b border-white/10 px-4 py-3.5">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-extrabold text-white">Thông báo</h3>
                {unreadCount > 0 && (
                  <span className="rounded-full bg-[#F45D32]/15 px-2 py-0.5 text-[11px] font-bold text-[#F45D32]">
                    {unreadCount} mới
                  </span>
                )}
              </div>

              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#3B82F6] hover:underline"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  <span>Đọc tất cả</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 border-b border-white/5 px-4 py-2.5">
              <button
                type="button"
                onClick={() => setFilter('all')}
                className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                  filter === 'all'
                    ? 'bg-[#3B82F6] text-white'
                    : 'bg-[#0E1117] text-[#94A3B8] hover:text-white'
                }`}
              >
                Tất cả ({items.length})
              </button>
              <button
                type="button"
                onClick={() => setFilter('unread')}
                className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                  filter === 'unread'
                    ? 'bg-[#3B82F6] text-white'
                    : 'bg-[#0E1117] text-[#94A3B8] hover:text-white'
                }`}
              >
                Chưa đọc ({unreadCount})
              </button>
            </div>

            <div className="max-h-[420px] divide-y divide-white/5 overflow-y-auto">
              {visibleItems.length === 0 ? (
                <div className="p-8 text-center text-xs font-semibold text-[#94A3B8]">
                  Chưa có thông báo mới.
                </div>
              ) : (
                visibleItems.map((notif) => {
                  const meta = getKindMeta(notif.kind);
                  const Icon = meta.icon;
                  return (
                    <button
                      key={notif.id}
                      type="button"
                      onClick={() => handleClickNotification(notif)}
                      className={`flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors hover:bg-white/[0.04] ${
                        notif.is_read ? 'opacity-75' : 'bg-[#3B82F6]/[0.04]'
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${meta.iconBox}`}
                      >
                        <Icon className="h-4.5 w-4.5" />
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${meta.badgeClass}`}
                          >
                            {meta.badge}
                          </span>
                          <span className="flex items-center gap-1.5 text-[11px] text-[#94A3B8]">
                            {formatTimeAgo(notif.created_at)}
                            {!notif.is_read && (
                              <span className="h-2 w-2 rounded-full bg-[#3B82F6]" />
                            )}
                          </span>
                        </div>

                        <p className="mt-1.5 text-xs font-extrabold text-white sm:text-sm">
                          {notif.title}
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed text-[#94A3B8]">
                          {notif.body}
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
