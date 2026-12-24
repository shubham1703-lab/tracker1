import { useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';
import type { StudyEntry } from '../types/study';

interface LogSessionFormProps {
  todayIso: string;
  subjectSuggestions: string[];
  storageAvailable: boolean;
  onAddSession: (entry: Omit<StudyEntry, 'id'>) => void;
}

export function LogSessionForm({
  todayIso,
  subjectSuggestions,
  storageAvailable,
  onAddSession,
}: LogSessionFormProps) {
  const [subject, setSubject] = useState('');
  const [hours, setHours] = useState('');
  const [date, setDate] = useState(todayIso);
  const [note, setNote] = useState('');
  const [feedback, setFeedback] = useState(
    'Entries persist in your browser via localStorage.',
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedSubject = subject.trim();
    const parsedHours = Number.parseFloat(hours);

    if (!trimmedSubject || !Number.isFinite(parsedHours) || parsedHours <= 0) {
      setFeedback('Enter a subject name and positive study hours.');
      return;
    }

    onAddSession({
      subject: trimmedSubject,
      hours: parsedHours,
      date: date || todayIso,
      note: note.trim(),
    });

    setSubject('');
    setHours('');
    setNote('');
    setFeedback(`Logged ${parsedHours.toFixed(1)}h for ${trimmedSubject}.`);
  };

  return (
    <section aria-label="Log study session">
      <article className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-md">
        <header className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Log today&apos;s session
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Add study hours, tag a subject, and jot down a brief diary reflection.
            </p>
          </div>
          <span className="font-mono text-mono-sm text-light-primary bg-light-secondary-container px-gutter-sm py-gutter-xs rounded-full whitespace-nowrap shrink-0">
            {storageAvailable ? 'Saved locally' : 'Session memory'}
          </span>
        </header>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                Subject
              </span>
              <input
                type="text"
                required
                list="subject-suggestions"
                placeholder="e.g. Algorithms"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none transition-colors duration-100"
              />
              <datalist id="subject-suggestions">
                {subjectSuggestions.map((suggestion) => (
                  <option key={suggestion} value={suggestion} />
                ))}
              </datalist>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                Hours studied
              </span>
              <input
                type="number"
                required
                min={0.25}
                max={16}
                step={0.25}
                placeholder="1.5"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none transition-colors duration-100 tabular-nums"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                Date
              </span>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none transition-colors duration-100 tabular-nums"
              />
            </label>
          </div>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">
              Diary note
            </span>
            <textarea
              rows={2}
              placeholder="What clicked today, what felt tricky, or what to review next..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none transition-colors duration-100 resize-y"
            />
          </label>

          <footer className="pt-gutter-sm border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
            <span
              className="font-body text-body-sm text-light-on-surface-variant"
              aria-live="polite"
            >
              {feedback}
            </span>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-100 whitespace-nowrap shrink-0"
            >
              <Plus className="w-[18px] h-[18px]" strokeWidth={2} aria-hidden="true" />
              <span>Save session</span>
            </button>
          </footer>
        </form>
      </article>
    </section>
  );
}
