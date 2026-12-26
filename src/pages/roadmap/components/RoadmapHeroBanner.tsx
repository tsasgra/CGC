import { useState } from 'react';
import { Calendar, ChevronDown, Sparkles } from 'lucide-react';
import type { ActiveRoadmapCourse } from './roadmapStore';
import { formatMinutesToHours, getCourseTasks } from './roadmapStore';

interface RoadmapHeroBannerProps {
  courses: ActiveRoadmapCourse[];
  activeCourse: ActiveRoadmapCourse;
  onSelectCourse: (courseId: string) => void;
}

function RunningCatIllustration() {
  return (
    <svg
      viewBox="0 0 420 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-full w-full object-cover select-none"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="skyNight" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1B2845" stopOpacity="0" />
          <stop offset="35%" stopColor="#2A4478" />
          <stop offset="100%" stopColor="#3F69B3" />
        </linearGradient>
        <linearGradient id="hillBack" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2A4A6B" />
          <stop offset="100%" stopColor="#1A324B" />
        </linearGradient>
        <linearGradient id="hillFront" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2EC492" />
          <stop offset="100%" stopColor="#157A5E" />
        </linearGradient>
        <linearGradient id="roadPath" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#E6D5B8" />
          <stop offset="100%" stopColor="#FFF3D6" />
        </linearGradient>
      </defs>

      {/* Twilight Sky */}
      <rect width="420" height="180" fill="url(#skyNight)" />

      {/* Soft Clouds & Stars */}
      <ellipse cx="230" cy="36" rx="34" ry="11" fill="#FFFFFF" fillOpacity="0.16" />
      <ellipse cx="250" cy="32" rx="22" ry="9" fill="#FFFFFF" fillOpacity="0.16" />
      <ellipse cx="355" cy="28" rx="28" ry="9" fill="#FFFFFF" fillOpacity="0.14" />
      <circle cx="155" cy="34" r="2" fill="#FCD34D" fillOpacity="0.85" />
      <circle cx="195" cy="22" r="1.5" fill="#FFFFFF" fillOpacity="0.7" />
      <circle cx="315" cy="20" r="1.8" fill="#FCD34D" fillOpacity="0.8" />

      {/* Distant Mountain Silhouettes */}
      <path
        d="M80 155Q155 82 230 125T380 105L420 120V180H80V155Z"
        fill="url(#hillBack)"
      />

      {/* Green Rolling Meadow */}
      <path
        d="M110 180Q215 112 315 104Q375 99 420 112V180H110Z"
        fill="url(#hillFront)"
      />

      {/* Winding Road Leading to Goal Flag */}
      <path
        d="M210 180C230 155 290 148 318 134C342 122 318 112 344 102C354 98 362 96 368 96C358 104 374 114 352 126C328 140 278 156 266 180H210Z"
        fill="url(#roadPath)"
      />

      {/* Goal Flag on the Hilltop */}
      <g transform="translate(364 62)">
        <line
          x1="2"
          y1="0"
          x2="2"
          y2="36"
          stroke="#F8FAFC"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path d="M3 2L26 10L3 18V2Z" fill="#F45D32" />
      </g>

      {/* Small Flowers along the Path */}
      <circle cx="322" cy="162" r="3" fill="#FFFFFF" />
      <circle cx="322" cy="162" r="1.2" fill="#FCD34D" />
      <circle cx="342" cy="154" r="3" fill="#FFFFFF" />
      <circle cx="342" cy="154" r="1.2" fill="#FCD34D" />
      <circle cx="366" cy="164" r="3.5" fill="#FFFFFF" />
      <circle cx="366" cy="164" r="1.4" fill="#FCD34D" />
      <circle cx="195" cy="166" r="2.8" fill="#FFFFFF" />
      <circle cx="195" cy="166" r="1.1" fill="#FCD34D" />

      {/* Cute Running Cat with Blue Backpack & Yellow Scarf */}
      <g transform="translate(188 74)">
        {/* Ground shadow */}
        <ellipse cx="42" cy="86" rx="26" ry="6" fill="#0E1117" fillOpacity="0.3" />

        {/* Flowing Yellow Scarf Tail */}
        <path
          d="M28 40C14 36 6 28 2 22C10 21 20 26 30 33Z"
          fill="#FCD34D"
          stroke="#B45309"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M27 42C14 44 6 42 0 38C9 35 18 35 28 37Z"
          fill="#FBBF24"
          stroke="#B45309"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />

        {/* Cat Body (running pose) */}
        <ellipse
          cx="44"
          cy="56"
          rx="18"
          ry="16"
          fill="#FFFFFF"
          stroke="#1E293B"
          strokeWidth="2"
        />
        {/* Running legs */}
        <ellipse
          cx="30"
          cy="71"
          rx="9"
          ry="5.5"
          transform="rotate(-20 30 71)"
          fill="#FFFFFF"
          stroke="#1E293B"
          strokeWidth="2"
        />
        <ellipse
          cx="58"
          cy="72"
          rx="9"
          ry="5.5"
          transform="rotate(24 58 72)"
          fill="#FFFFFF"
          stroke="#1E293B"
          strokeWidth="2"
        />
        {/* Front raised paw */}
        <ellipse
          cx="62"
          cy="52"
          rx="7"
          ry="4.5"
          transform="rotate(-15 62 52)"
          fill="#FFFFFF"
          stroke="#1E293B"
          strokeWidth="2"
        />

        {/* Blue Backpack */}
        <rect
          x="18"
          y="40"
          width="22"
          height="24"
          rx="8"
          fill="#3B82F6"
          stroke="#1E3A8A"
          strokeWidth="2"
        />
        <rect
          x="22"
          y="50"
          width="14"
          height="10"
          rx="4"
          fill="#60A5FA"
          stroke="#1E3A8A"
          strokeWidth="1.5"
        />
        {/* Backpack strap */}
        <path
          d="M38 42C44 46 44 58 38 62"
          stroke="#1E3A8A"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Cat Head */}
        <path
          d="M32 22L36 8L46 16C49 15 53 15 56 16L66 8L70 22C73 26 74 30 73 35C71 43 62 47 51 47C40 47 31 43 29 35C28 30 29 26 32 22Z"
          fill="#FFFFFF"
          stroke="#1E293B"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Inner Ears */}
        <path d="M36 19L38 12L43 17Z" fill="#FCA5A5" />
        <path d="M66 19L64 12L59 17Z" fill="#FCA5A5" />

        {/* Yellow Scarf Collar */}
        <rect
          x="33"
          y="41"
          width="34"
          height="8"
          rx="4"
          fill="#FCD34D"
          stroke="#B45309"
          strokeWidth="1.5"
        />

        {/* Happy Face */}
        <circle cx="44" cy="31" r="2.2" fill="#0E1117" />
        <circle cx="60" cy="31" r="2.2" fill="#0E1117" />
        <ellipse cx="39" cy="35" rx="3" ry="1.8" fill="#FDA4AF" fillOpacity="0.7" />
        <ellipse cx="65" cy="35" rx="3" ry="1.8" fill="#FDA4AF" fillOpacity="0.7" />
        <path
          d="M49 34C50.5 36.2 53.5 36.2 55 34"
          stroke="#0E1117"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

export function RoadmapHeroBanner({
  courses,
  activeCourse,
  onSelectCourse,
}: RoadmapHeroBannerProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const tasks = getCourseTasks(activeCourse.days);
  const completedCount = tasks.filter((t) => t.completed).length;
  const totalCount = tasks.length;
  const progressPct =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const remainingMinutes = tasks
    .filter((t) => !t.completed)
    .reduce((sum, t) => sum + t.estimatedMinutes, 0);

  return (
    <div className="relative z-20 rounded-3xl border border-white/10 bg-gradient-to-r from-[#162238] via-[#1B2845] to-[#1D3157]">
      <div className="grid grid-cols-1 md:grid-cols-12">
        {/* Left Info & Course Switcher */}
        <div className="relative z-10 flex flex-col justify-center p-6 sm:p-7 md:col-span-7">
          {/* Course Switcher Dropdown */}
          <div className="relative inline-block w-fit">
            <button
              type="button"
              onClick={() => setDropdownOpen((v) => !v)}
              className="group inline-flex items-center gap-2 text-left text-2xl font-extrabold tracking-tight text-white transition-colors hover:text-[#93C5FD] sm:text-3xl"
            >
              <span>{activeCourse.course.title}</span>
              <ChevronDown
                className={`h-5 w-5 text-[#94A3B8] transition-transform ${
                  dropdownOpen ? 'rotate-180 text-white' : ''
                }`}
              />
            </button>

            {activeCourse.course.aiGenerated && (
              <span className="ml-3 inline-flex items-center gap-1 rounded-full bg-[#9B6BFF]/20 px-2.5 py-0.5 align-middle text-xs font-bold text-[#C4B5FD]">
                <Sparkles className="h-3 w-3 text-[#9B6BFF]" />
                <span>AI-generated</span>
              </span>
            )}

            {dropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setDropdownOpen(false)}
                  aria-hidden="true"
                />
                <div className="absolute left-0 z-20 mt-2 w-64 rounded-2xl border border-white/10 bg-[#1B202C] p-1.5 shadow-2xl">
                  <p className="px-3 py-1.5 text-xs font-semibold text-[#94A3B8]">
                    Chuyển môn học đã thêm
                  </p>
                  {courses.map((item) => {
                    const isCurrent = item.course.id === activeCourse.course.id;
                    return (
                      <button
                        key={item.course.id}
                        type="button"
                        onClick={() => {
                          onSelectCourse(item.course.id);
                          setDropdownOpen(false);
                        }}
                        className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm font-semibold transition-colors ${
                          isCurrent
                            ? 'bg-[#3B82F6]/20 text-white'
                            : 'text-[#CBD5E1] hover:bg-white/5 hover:text-white'
                        }`}
                      >
                        <span className="flex items-center gap-2 truncate">
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${item.symbolBg} ${item.symbolColor}`}
                          >
                            {item.symbol}
                          </span>
                          <span className="truncate">{item.course.title}</span>
                        </span>
                        <span className="shrink-0 text-xs text-[#94A3B8]">
                          {item.daysLeft} ngày
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          {/* Exam Countdown */}
          <div className="mt-2.5 flex items-center gap-2 text-sm text-[#CBD5E1]">
            <Calendar className="h-4 w-4 text-[#FCD34D]" />
            <span>
              Thi ngày{' '}
              <strong className="font-bold text-white">
                {activeCourse.examDateLabel}
              </strong>{' '}
              · Còn{' '}
              <strong className="font-bold text-[#FCD34D]">
                {activeCourse.daysLeft} ngày
              </strong>
            </span>
          </div>

          {/* Progress Summary + Bar */}
          <div className="mt-4 max-w-md">
            <div className="flex items-center justify-between text-xs sm:text-sm">
              <span className="text-[#CBD5E1]">
                Tiến độ môn học ·{' '}
                <strong className="font-bold text-white">
                  {completedCount}/{totalCount} chủ đề
                </strong>{' '}
                · Còn {formatMinutesToHours(remainingMinutes)}
              </span>
              <span className="ml-3 font-extrabold text-[#FCD34D] tabular-nums">
                {progressPct}%
              </span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-[#2EC492] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Right Cat Running Illustration */}
        <div className="relative h-40 overflow-hidden rounded-b-3xl md:col-span-5 md:h-auto md:rounded-r-3xl md:rounded-bl-none">
          <RunningCatIllustration />
          <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-20 bg-gradient-to-r from-[#1B2845] to-transparent md:block" />
        </div>
      </div>
    </div>
  );
}
