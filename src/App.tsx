import { useMemo, useState } from 'react';
import { Flame } from 'lucide-react';
import { Header } from './components/Header';
import { LogSessionForm } from './components/LogSessionForm';
import { RecentEntries } from './components/RecentEntries';
import { SummaryStrip } from './components/SummaryStrip';
import { WeeklyAnalytics } from './components/WeeklyAnalytics';
import {
  BASELINE_BEST_STREAK,
  DEFAULT_SUBJECT_SUGGESTIONS,
  computeCurrentStreak,
  computeLongestStreak,
  computeSubjectBreakdown,
  computeWeeklyDayTotals,
  getLast7Days,
  getLocalIsoDate,
  loadDailyGoal,
  loadEntries,
  saveDailyGoal,
  saveEntries,
} from './lib/studyStorage';
import type { StudyEntry } from './types/study';

export default function App() {
  const [todayIso] = useState<string>(() => getLocalIsoDate());
  const [entries, setEntries] = useState<StudyEntry[]>(() => loadEntries(todayIso));
  const [dailyGoal, setDailyGoal] = useState<number>(() => loadDailyGoal());
  const [storageAvailable, setStorageAvailable] = useState<boolean>(true);
  const [activeSubject, setActiveSubject] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedDateFilter, setSelectedDateFilter] = useState<string | null>(null);
  const [lastDeleted, setLastDeleted] = useState<StudyEntry | null>(null);

  const persistEntries = (next: StudyEntry[]) => {
    setEntries(next);
    const saved = saveEntries(next);
    setStorageAvailable(saved);
  };

  const handleUpdateGoal = (goal: number) => {
    setDailyGoal(goal);
    const saved = saveDailyGoal(goal);
    setStorageAvailable(saved);
  };

  const handleAddSession = (payload: Omit<StudyEntry, 'id'>) => {
    const newEntry: StudyEntry = {
      ...payload,
      id: `entry-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    };
    persistEntries([newEntry, ...entries]);
    setLastDeleted(null);
  };

  const handleUpdateEntry = (updated: StudyEntry) => {
    const next = entries.map((entry) =>
      entry.id === updated.id ? updated : entry,
    );
    persistEntries(next);
  };

  const handleDeleteEntry = (entryToDelete: StudyEntry) => {
    const next = entries.filter((entry) => entry.id !== entryToDelete.id);
    persistEntries(next);
    setLastDeleted(entryToDelete);

    if (
      activeSubject !== 'All' &&
      !next.some((entry) => entry.subject === activeSubject)
    ) {
      setActiveSubject('All');
    }
  };

  const handleUndoDelete = () => {
    if (!lastDeleted) return;
    persistEntries([lastDeleted, ...entries]);
    setLastDeleted(null);
  };

  const handleClearAllFilters = () => {
    setActiveSubject('All');
    setSearchQuery('');
    setSelectedDateFilter(null);
  };

  const stats = useMemo(() => {
    const todayHours = entries
      .filter((entry) => entry.date === todayIso)
      .reduce((sum, entry) => sum + entry.hours, 0);

    const last7Set = new Set(getLast7Days(todayIso).map((day) => day.iso));
    const weekEntries = entries.filter((entry) => last7Set.has(entry.date));
    const weeklyHours = weekEntries.reduce((sum, entry) => sum + entry.hours, 0);

    const currentStreak = computeCurrentStreak(entries, todayIso);
    const longestStreak = computeLongestStreak(entries);
    const bestStreak = Math.max(BASELINE_BEST_STREAK, longestStreak, currentStreak);

    const dayTotals = computeWeeklyDayTotals(entries, todayIso, dailyGoal);
    const subjectTotals = computeSubjectBreakdown(entries, todayIso);

    const uniqueSubjects = Array.from(new Set(entries.map((e) => e.subject)));
    const subjectSuggestions = Array.from(
      new Set([...DEFAULT_SUBJECT_SUGGESTIONS, ...uniqueSubjects]),
    );

    return {
      todayHours,
      weeklyHours,
      weeklySessionCount: weekEntries.length,
      currentStreak,
      bestStreak,
      dayTotals,
      subjectTotals,
      uniqueSubjects,
      subjectSuggestions,
    };
  }, [entries, todayIso, dailyGoal]);

  return (
    <div className="min-h-screen w-full bg-light-surface text-light-on-surface">
      <Header
        todayIso={todayIso}
        dailyGoal={dailyGoal}
        onUpdateGoal={handleUpdateGoal}
      />

      <main className="max-w-4xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-xl">
        {/* Page Title & Streak Badge */}
        <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
              Study Stats &amp; Streak
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty max-w-prose">
              Track daily study hours, subjects, and reflections—saved directly in your browser&apos;s local storage.
            </p>
          </div>
          <div className="flex items-center">
            <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md whitespace-nowrap shrink-0">
              <Flame
                className="w-4 h-4 text-accent fill-accent shrink-0"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span className="tabular-nums">
                {stats.currentStreak}-day streak
              </span>
            </span>
          </div>
        </section>

        <SummaryStrip
          todayHours={stats.todayHours}
          dailyGoal={dailyGoal}
          currentStreak={stats.currentStreak}
          bestStreak={stats.bestStreak}
          weeklyHours={stats.weeklyHours}
          weeklySessionCount={stats.weeklySessionCount}
        />

        <LogSessionForm
          todayIso={todayIso}
          subjectSuggestions={stats.subjectSuggestions}
          storageAvailable={storageAvailable}
          onAddSession={handleAddSession}
        />

        <WeeklyAnalytics
          dayTotals={stats.dayTotals}
          subjectTotals={stats.subjectTotals}
          dailyGoal={dailyGoal}
          selectedDateFilter={selectedDateFilter}
          activeSubject={activeSubject}
          onSelectDateFilter={setSelectedDateFilter}
          onSelectSubject={setActiveSubject}
        />

        <RecentEntries
          entries={entries}
          allSubjects={stats.uniqueSubjects}
          activeSubject={activeSubject}
          searchQuery={searchQuery}
          selectedDateFilter={selectedDateFilter}
          lastDeleted={lastDeleted}
          onSelectSubject={setActiveSubject}
          onSearchChange={setSearchQuery}
          onClearDateFilter={() => setSelectedDateFilter(null)}
          onClearAllFilters={handleClearAllFilters}
          onUpdateEntry={handleUpdateEntry}
          onDeleteEntry={handleDeleteEntry}
          onUndoDelete={handleUndoDelete}
          onDismissUndo={() => setLastDeleted(null)}
        />
      </main>
    </div>
  );
}
