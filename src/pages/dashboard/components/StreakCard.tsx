import { useState, type CSSProperties } from 'react';
import { Check, Flame, Pause, Play } from 'lucide-react';
import { WEEKDAYS, calcStreak, weekOf } from '../dashboardData';

const FLYING_CATS = [
  { color: '#fffefa', tilt: -12, phase: '24deg' },
  { color: '#ffb55c', tilt: 14, phase: '114deg' },
  { color: '#c0affe', tilt: -12, phase: '204deg' },
  { color: '#a0f7df', tilt: 14, phase: '294deg' },
] as const;

function FlyingCat({ color, tilt }: { color: string; tilt: number }) {
  return (
    <svg
      viewBox="0 0 60 54"
      style={{ rotate: `${tilt}deg` }}
      fill={color}
      stroke="#162448"
      strokeWidth="2.4"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d="M10 20Q7 -3 14 3L25 11Q31 9 36 11L47 3Q53 -2 51 22C65 52 -4 52 10 20Z" />
      <path d="M14 16L13 8L20 13M41 13L48 8L47 16" fill="#ff99a6" stroke="none" />
      <path d="M21 23v3m18-3v3m-13 2q2 4 4 0q2 4 4 0" fill="none" />
      <path d="M14 30h4m24 0h4" stroke="#ff8e95" strokeWidth="4" />
      <path d="M11 39Q30 46 49 39L47 44Q30 50 13 44Z" fill="#ff656a" />
      <path d="M12 37c-7 3 1 14 7 10s0-12-7-10Zm36 0c7 3-1 14-7 10s0-12 7-10Z" />
    </svg>
  );
}

interface StreakCardProps {
  activityDays: Set<string>;
  today: string;
  onOpenStreakModal: () => void;
}

export function StreakCard({ activityDays, today, onOpenStreakModal }: StreakCardProps) {
  const [paused, setPaused] = useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );

  const count = calcStreak(activityDays, today);
  const weekDays = weekOf(today);

  return (
    <section className="miu-sky">
      <div className="miu-dash-row">
        <h2>Chuỗi ngày học</h2>
        <button
          type="button"
          className="miu-dash-icon"
          aria-label={paused ? 'Cho mèo bay' : 'Tạm dừng mèo bay'}
          onClick={() => setPaused((prev) => !prev)}
        >
          {paused ? <Play size={15} fill="currentColor" /> : <Pause size={15} fill="currentColor" />}
        </button>
      </div>

      <p>
        {activityDays.has(today)
          ? 'Bạn đã học hôm nay!'
          : count > 0
            ? 'Học hôm nay để giữ chuỗi nhé!'
            : 'Bắt đầu chuỗi mới hôm nay!'}
      </p>

      <div className={`miu-galaxy${paused ? ' paused' : ''}`}>
        <div aria-hidden="true" className="miu-orbit">
          {FLYING_CATS.map((cat) => (
            <div
              key={cat.color}
              className="miu-satellite"
              style={{ '--phase': cat.phase } as CSSProperties}
            >
              <div>
                <span>
                  <FlyingCat color={cat.color} tilt={cat.tilt} />
                </span>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          className="miu-medal"
          onClick={onOpenStreakModal}
          aria-label={`Chuỗi ${count} ngày liên tiếp, bấm để xem chi tiết`}
        >
          <b>
            <Flame fill="#ff822d" color="#ff5e27" strokeWidth={1.5} />
            {count}
          </b>
          ngày liên tiếp
        </button>
      </div>

      <div className="miu-dash-week">
        {weekDays.map((day, index) => {
          const studied = activityDays.has(day);
          const isToday = day === today;
          const hasIcon = studied || isToday;

          return (
            <span key={day} aria-current={isToday ? 'date' : undefined}>
              <i className={hasIcon ? 'has-icon' : undefined}>
                {studied ? (
                  <Check size={14} strokeWidth={3} />
                ) : isToday ? (
                  <Flame size={17} fill="#ff9e23" color="#ff6312" />
                ) : null}
              </i>
              {WEEKDAYS[index]}
            </span>
          );
        })}
      </div>
    </section>
  );
}
