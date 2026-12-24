import type { DayTotal, SubjectTotal } from '../types/study';

interface WeeklyAnalyticsProps {
  dayTotals: DayTotal[];
  subjectTotals: SubjectTotal[];
  dailyGoal: number;
  selectedDateFilter: string | null;
  activeSubject: string;
  onSelectDateFilter: (isoDate: string | null) => void;
  onSelectSubject: (subject: string) => void;
}

export function WeeklyAnalytics({
  dayTotals,
  subjectTotals,
  dailyGoal,
  selectedDateFilter,
  activeSubject,
  onSelectDateFilter,
  onSelectSubject,
}: WeeklyAnalyticsProps) {
  const maxHours = Math.max(dailyGoal, ...dayTotals.map((d) => d.hours), 1);

  return (
    <section
      aria-label="Weekly trend and subject breakdown"
      className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md items-stretch"
    >
      {/* 7-Day Bar Trend */}
      <article className="h-full rounded border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col justify-between gap-gutter-lg">
        <header className="flex items-center justify-between gap-gutter-sm">
          <h2 className="font-title text-title-lg text-light-on-surface">
            7-day study rhythm
          </h2>
          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums whitespace-nowrap shrink-0">
            Goal: {dailyGoal.toFixed(1)}h
          </span>
        </header>

        <div className="relative grid grid-cols-7 gap-gutter-sm items-end min-h-36 pt-gutter-md border-b border-light-outline-variant pb-gutter-sm">
          {dayTotals.map((day) => {
            const heightPx = Math.max(6, Math.round((day.hours / maxHours) * 96));
            const isSelected = selectedDateFilter === day.iso;
            const barColor = day.metGoal
              ? 'bg-accent'
              : day.hours > 0
                ? 'bg-light-primary'
                : 'bg-light-surface-container-high';

            return (
              <button
                key={day.iso}
                type="button"
                onClick={() =>
                  onSelectDateFilter(isSelected ? null : day.iso)
                }
                aria-pressed={isSelected}
                title={`${day.label} (${day.shortDate}): ${day.hours.toFixed(1)}h${
                  day.metGoal ? ' — Goal met' : ''
                }`}
                className={`group flex flex-col items-center justify-end gap-gutter-xs rounded px-0.5 py-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-100 ${
                  isSelected
                    ? 'bg-light-secondary-container/60'
                    : 'hover:bg-light-surface-container-low'
                }`}
              >
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {day.hours > 0 ? `${day.hours.toFixed(1)}h` : '—'}
                </span>
                <div
                  className={`w-full max-w-8 rounded-sm ${barColor} transition-opacity duration-100 group-hover:opacity-90`}
                  style={{ height: `${heightPx}px` }}
                />
                <span
                  className={`font-label text-label-sm ${
                    day.isToday || isSelected
                      ? 'text-light-on-surface font-semibold'
                      : 'text-light-on-surface-variant'
                  }`}
                >
                  {day.label}
                </span>
              </button>
            );
          })}
        </div>

        <p className="font-body text-body-sm text-light-on-surface-variant">
          Amber bars mark days that met or exceeded your daily goal. Select a bar to filter entries.
        </p>
      </article>

      {/* Subject Breakdown */}
      <article className="h-full rounded border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col justify-between gap-gutter-md">
        <header className="flex items-center justify-between gap-gutter-sm">
          <h2 className="font-title text-title-lg text-light-on-surface">
            Hours by subject
          </h2>
          <span className="font-label text-label-md text-light-on-surface-variant whitespace-nowrap shrink-0">
            Last 7 days
          </span>
        </header>

        {subjectTotals.length === 0 ? (
          <div className="flex-1 flex items-center">
            <p className="font-body text-body-md text-light-on-surface-variant">
              No subjects logged in the last 7 days.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-gutter-md flex-1 justify-center">
            {subjectTotals.map((item) => {
              const isSelected = activeSubject === item.subject;
              return (
                <button
                  key={item.subject}
                  type="button"
                  onClick={() =>
                    onSelectSubject(isSelected ? 'All' : item.subject)
                  }
                  aria-pressed={isSelected}
                  className={`w-full text-left flex flex-col gap-gutter-xs rounded px-1.5 py-1 -mx-1.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-100 ${
                    isSelected
                      ? 'bg-light-secondary-container/60'
                      : 'hover:bg-light-surface-container-low'
                  }`}
                >
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="font-label text-label-md text-light-on-surface">
                      {item.subject}
                    </span>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums whitespace-nowrap shrink-0">
                      {item.hours.toFixed(1)}h ({item.percentage}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-light-surface-container-high overflow-hidden">
                    <div
                      className="h-full rounded-full bg-light-primary"
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </article>
    </section>
  );
}
