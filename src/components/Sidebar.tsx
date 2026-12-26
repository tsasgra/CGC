import { BookOpen, CalendarDays, Compass, Sparkles } from 'lucide-react';

export type ActiveTab = 'onboarding' | 'today' | 'timetable';

interface SidebarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  courseTitle: string;
  isAiGenerated?: boolean;
  onOpenAiImport: () => void;
}

export function Sidebar({
  activeTab,
  onSelectTab,
  courseTitle,
  isAiGenerated,
  onOpenAiImport,
}: SidebarProps) {
  const navItems: { id: ActiveTab; label: string; icon: typeof Compass }[] = [
    { id: 'onboarding', label: 'Thiết lập lộ trình', icon: Compass },
    { id: 'today', label: 'Học hôm nay', icon: BookOpen },
    { id: 'timetable', label: 'Lịch ôn thi', icon: CalendarDays },
  ];

  return (
    <aside className="flex w-full flex-col border-b border-slate-200 bg-white p-4 md:w-64 md:border-r md:border-b-0">
      <div className="mb-6">
        <p className="text-xs font-semibold tracking-wider text-indigo-600 uppercase">
          MiniHack 2026
        </p>
        <h1 className="mt-1 text-lg font-bold text-slate-900">StudyFlow</h1>
        <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
          <span className="truncate font-medium text-slate-700">{courseTitle}</span>
          {isAiGenerated && (
            <span className="rounded-full bg-purple-100 px-2 py-0.5 text-[10px] font-semibold text-purple-700">
              AI-generated
            </span>
          )}
        </div>
      </div>

      <nav className="flex flex-1 flex-row gap-1 md:flex-col">
        {navItems.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      <button
        type="button"
        onClick={onOpenAiImport}
        className="mt-4 flex items-center justify-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50/70 px-3 py-2 text-sm font-medium text-indigo-700 transition-colors hover:bg-indigo-100"
      >
        <Sparkles className="h-4 w-4" />
        <span>Import đề cương AI</span>
      </button>
    </aside>
  );
}
