import { Clock, Flame, LineChart } from 'lucide-react';

interface SummaryStripProps {
  todayHours: number;
  dailyGoal: number;
  currentStreak: number;
  bestStreak: number;
  weeklyHours: number;
  weeklySessionCount: number;
}

export function SummaryStrip({
  todayHours,
  dailyGoal,
  currentStreak,
  bestStreak,
  weeklyHours,
  weeklySessionCount,
}: SummaryStripProps) {
  const progressPct = Math.min(100, Math.round((todayHours / dailyGoal) * 100));
  const goalMet = todayHours >= dailyGoal && todayHours > 0;

  return (
    <section
      aria-label="Study summary metrics"
      className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch"
    >
      {/* Today's Hours vs Goal */}
      <article className="h-full rounded border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col justify-between gap-gutter-md">
        <header className="flex items-center justify-between gap-gutter-sm">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Today&apos;s progress
          </span>
          <Clock
            className="w-[18px] h-[18px] text-light-primary shrink-0"
            strokeWidth={1.8}
            aria-hidden="true"
          />
        </header>
        <div className="flex flex-col gap-gutter-sm">
          <div className="flex items-baseline gap-gutter-xs">
            <span className="font-mono text-mono-lg text-light-on-surface tabular-nums">
              {todayHours.toFixed(1)}h
            </span>
            <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              / {dailyGoal.toFixed(1)}h goal
            </span>
          </div>
          <div
            className="w-full h-2 rounded-full bg-light-surface-container-high overflow-hidden"
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Today's study goal progress"
          >
            <div
              className={`h-full rounded-full transition-colors duration-150 ${
                goalMet ? 'bg-accent' : 'bg-light-primary'
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </article>

      {/* Current & Best Streak */}
      <article className="h-full rounded border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col justify-between gap-gutter-md">
        <header className="flex items-center justify-between gap-gutter-sm">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Active streak
          </span>
          <Flame
            className="w-[18px] h-[18px] text-accent fill-accent shrink-0"
            strokeWidth={1.5}
            aria-hidden="true"
          />
        </header>
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-mono text-mono-lg text-light-on-surface tabular-nums">
            {currentStreak} {currentStreak === 1 ? 'day' : 'days'}
          </span>
          <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
            Personal best: {bestStreak} {bestStreak === 1 ? 'day' : 'days'}
          </span>
        </div>
      </article>

      {/* 7-Day Total */}
      <article className="h-full rounded border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col justify-between gap-gutter-md">
        <header className="flex items-center justify-between gap-gutter-sm">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Last 7 days
          </span>
          <LineChart
            className="w-[18px] h-[18px] text-light-secondary shrink-0"
            strokeWidth={1.8}
            aria-hidden="true"
          />
        </header>
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-mono text-mono-lg text-light-on-surface tabular-nums">
            {weeklyHours.toFixed(1)}h
          </span>
          <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
            Across {weeklySessionCount} logged{' '}
            {weeklySessionCount === 1 ? 'session' : 'sessions'}
          </span>
        </div>
      </article>
    </section>
  );
}
