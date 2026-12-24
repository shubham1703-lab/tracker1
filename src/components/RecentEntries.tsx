import { useState, type FormEvent } from 'react';
import { Check, Pencil, Search, Trash2, X } from 'lucide-react';
import { formatEntryHours, formatShortDate } from '../lib/studyStorage';
import type { StudyEntry } from '../types/study';

interface RecentEntriesProps {
  entries: StudyEntry[];
  allSubjects: string[];
  activeSubject: string;
  searchQuery: string;
  selectedDateFilter: string | null;
  lastDeleted: StudyEntry | null;
  onSelectSubject: (subject: string) => void;
  onSearchChange: (query: string) => void;
  onClearDateFilter: () => void;
  onClearAllFilters: () => void;
  onUpdateEntry: (entry: StudyEntry) => void;
  onDeleteEntry: (entry: StudyEntry) => void;
  onUndoDelete: () => void;
  onDismissUndo: () => void;
}

export function RecentEntries({
  entries,
  allSubjects,
  activeSubject,
  searchQuery,
  selectedDateFilter,
  lastDeleted,
  onSelectSubject,
  onSearchChange,
  onClearDateFilter,
  onClearAllFilters,
  onUpdateEntry,
  onDeleteEntry,
  onUndoDelete,
  onDismissUndo,
}: RecentEntriesProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editSubject, setEditSubject] = useState('');
  const [editHours, setEditHours] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editNote, setEditNote] = useState('');

  const query = searchQuery.trim().toLowerCase();
  const filteredEntries = entries
    .filter((e) => activeSubject === 'All' || e.subject === activeSubject)
    .filter((e) => !selectedDateFilter || e.date === selectedDateFilter)
    .filter(
      (e) =>
        !query ||
        e.subject.toLowerCase().includes(query) ||
        e.note.toLowerCase().includes(query),
    )
    .sort((a, b) => {
      const dateCmp = b.date.localeCompare(a.date);
      if (dateCmp !== 0) return dateCmp;
      return b.id.localeCompare(a.id);
    });

  const filterOptions = ['All', ...allSubjects];
  const hasActiveFilters =
    activeSubject !== 'All' || Boolean(selectedDateFilter) || query.length > 0;

  const startEditing = (entry: StudyEntry) => {
    setEditingId(entry.id);
    setEditSubject(entry.subject);
    setEditHours(String(entry.hours));
    setEditDate(entry.date);
    setEditNote(entry.note);
  };

  const cancelEditing = () => {
    setEditingId(null);
  };

  const handleSaveEdit = (event: FormEvent<HTMLFormElement>, id: string) => {
    event.preventDefault();
    const trimmedSubject = editSubject.trim();
    const parsedHours = Number.parseFloat(editHours);
    if (!trimmedSubject || !Number.isFinite(parsedHours) || parsedHours <= 0) {
      return;
    }
    onUpdateEntry({
      id,
      subject: trimmedSubject,
      hours: parsedHours,
      date: editDate,
      note: editNote.trim(),
    });
    setEditingId(null);
  };

  return (
    <section
      aria-label="Recent study entries"
      className="flex flex-col gap-gutter-md"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Recent entries
          </h2>
          {selectedDateFilter && (
            <button
              type="button"
              onClick={onClearDateFilter}
              className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container font-mono text-mono-sm hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-opacity duration-100"
            >
              <span>{formatShortDate(selectedDateFilter)}</span>
              <X className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
            </button>
          )}
        </div>

        <label className="w-full sm:w-64">
          <span className="sr-only">Search entries</span>
          <div className="relative flex items-center">
            <Search
              className="w-[16px] h-[16px] absolute left-gutter-md text-light-on-surface-variant pointer-events-none"
              strokeWidth={1.8}
              aria-hidden="true"
            />
            <input
              type="search"
              placeholder="Search notes or subjects..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest pl-10 pr-gutter-md py-gutter-xs font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none transition-colors duration-100"
            />
          </div>
        </label>
      </div>

      {/* Undo banner after deleting an entry */}
      {lastDeleted && (
        <div
          role="status"
          className="rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-sm"
        >
          <span className="font-body text-body-sm text-light-on-surface">
            Removed <strong className="font-medium">{lastDeleted.subject}</strong>{' '}
            ({formatEntryHours(lastDeleted.hours)} on{' '}
            {formatShortDate(lastDeleted.date)}).
          </span>
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={onUndoDelete}
              className="font-label text-label-md text-light-primary hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
            >
              Undo
            </button>
            <button
              type="button"
              onClick={onDismissUndo}
              aria-label="Dismiss message"
              className="inline-flex items-center justify-center w-6 h-6 rounded text-light-on-surface-variant hover:text-light-on-surface"
            >
              <X className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Subject Filter Chips */}
      <div
        className="flex flex-wrap items-center gap-gutter-sm"
        role="group"
        aria-label="Filter entries by subject"
      >
        {filterOptions.map((subject) => {
          const isSelected = activeSubject === subject;
          return (
            <button
              key={subject}
              type="button"
              onClick={() => onSelectSubject(subject)}
              aria-pressed={isSelected}
              className={
                isSelected
                  ? 'inline-flex items-center px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-label text-label-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-100 whitespace-nowrap shrink-0'
                  : 'inline-flex items-center px-gutter-md py-gutter-xs rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant font-label text-label-md hover:bg-light-surface-container-low hover:text-light-on-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-100 whitespace-nowrap shrink-0'
              }
            >
              <span>{subject === 'All' ? 'All subjects' : subject}</span>
            </button>
          );
        })}
      </div>

      {/* Entries List */}
      <div className="flex flex-col gap-gutter-md">
        {filteredEntries.length === 0 ? (
          <div className="rounded border border-light-outline-variant bg-light-surface-container-low p-gutter-lg text-center flex flex-col items-center gap-gutter-sm">
            <p className="font-body text-body-md text-light-on-surface-variant">
              {hasActiveFilters
                ? 'No matching study entries found—log a new session above or clear your filter.'
                : 'No study entries logged yet—record your first session above to start a streak.'}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={onClearAllFilters}
                className="inline-flex items-center justify-center px-gutter-md py-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-md hover:bg-light-surface-container transition-colors duration-100"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          filteredEntries.map((entry) => {
            const isEditing = editingId === entry.id;

            if (isEditing) {
              return (
                <article
                  key={entry.id}
                  className="rounded border border-light-primary bg-light-surface-container-lowest p-gutter-lg"
                >
                  <form
                    onSubmit={(e) => handleSaveEdit(e, entry.id)}
                    className="flex flex-col gap-gutter-md"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
                      <label className="flex flex-col gap-gutter-xs">
                        <span className="font-label text-label-md text-light-on-surface">
                          Subject
                        </span>
                        <input
                          type="text"
                          required
                          value={editSubject}
                          onChange={(e) => setEditSubject(e.target.value)}
                          className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-xs font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                        />
                      </label>
                      <label className="flex flex-col gap-gutter-xs">
                        <span className="font-label text-label-md text-light-on-surface">
                          Hours
                        </span>
                        <input
                          type="number"
                          required
                          min={0.25}
                          max={16}
                          step={0.25}
                          value={editHours}
                          onChange={(e) => setEditHours(e.target.value)}
                          className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-xs font-mono text-mono-md text-light-on-surface tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                        />
                      </label>
                      <label className="flex flex-col gap-gutter-xs">
                        <span className="font-label text-label-md text-light-on-surface">
                          Date
                        </span>
                        <input
                          type="date"
                          required
                          value={editDate}
                          onChange={(e) => setEditDate(e.target.value)}
                          className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-xs font-mono text-mono-md text-light-on-surface tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                        />
                      </label>
                    </div>
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-md text-light-on-surface">
                        Diary note
                      </span>
                      <textarea
                        rows={2}
                        value={editNote}
                        onChange={(e) => setEditNote(e.target.value)}
                        className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-xs font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                      />
                    </label>
                    <div className="flex items-center justify-end gap-gutter-sm">
                      <button
                        type="button"
                        onClick={cancelEditing}
                        className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-md hover:bg-light-surface-container transition-colors duration-100"
                      >
                        <X className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                        <span>Cancel</span>
                      </button>
                      <button
                        type="submit"
                        className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors duration-100"
                      >
                        <Check className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                        <span>Save changes</span>
                      </button>
                    </div>
                  </form>
                </article>
              );
            }

            return (
              <article
                key={entry.id}
                className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-sm"
              >
                <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <div className="flex flex-wrap items-center gap-gutter-sm">
                    <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md">
                      {entry.subject}
                    </span>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      {formatShortDate(entry.date)}
                    </span>
                  </div>
                  <div className="flex items-center gap-gutter-sm">
                    <span className="font-mono text-mono-md text-light-primary tabular-nums">
                      {formatEntryHours(entry.hours)}
                    </span>
                    <button
                      type="button"
                      onClick={() => startEditing(entry)}
                      aria-label={`Edit ${entry.subject} entry`}
                      className="inline-flex items-center justify-center w-8 h-8 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-100"
                    >
                      <Pencil className="w-3.5 h-3.5" strokeWidth={1.8} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteEntry(entry)}
                      aria-label={`Delete ${entry.subject} entry`}
                      className="inline-flex items-center justify-center w-8 h-8 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-error focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-100"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.8} aria-hidden="true" />
                    </button>
                  </div>
                </header>
                {entry.note && (
                  <p className="font-body text-body-md text-light-on-surface-variant max-w-prose text-pretty">
                    {entry.note}
                  </p>
                )}
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}
