import { useEffect, useState, type FormEvent } from 'react';
import { BookOpen } from 'lucide-react';
import { formatHeaderDate } from '../lib/studyStorage';

interface HeaderProps {
  todayIso: string;
  dailyGoal: number;
  onUpdateGoal: (goal: number) => void;
}

export function Header({ todayIso, dailyGoal, onUpdateGoal }: HeaderProps) {
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [goalDraft, setGoalDraft] = useState(dailyGoal.toFixed(1));
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    setGoalDraft(dailyGoal.toFixed(1));
  }, [dailyGoal]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = Number.parseFloat(goalDraft);
    if (!Number.isFinite(parsed) || parsed < 0.5 || parsed > 16) {
      setErrorMessage('Enter a goal between 0.5 and 16 hours.');
      return;
    }
    setErrorMessage('');
    onUpdateGoal(parsed);
    setIsEditorOpen(false);
  };

  const handleToggle = () => {
    setIsEditorOpen((prev) => {
      if (!prev) {
        setGoalDraft(dailyGoal.toFixed(1));
        setErrorMessage('');
      }
      return !prev;
    });
  };

  return (
    <header className="border-b border-light-outline-variant bg-light-surface">
      <div className="max-w-4xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <div className="w-8 h-8 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
            <BookOpen className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
          </div>
          <div className="flex flex-col">
            <span className="font-title text-title-md text-light-on-surface leading-tight">
              Folio
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant leading-tight">
              Local study &amp; diary ledger
            </span>
          </div>
        </div>

        <div className="flex items-center gap-gutter-sm">
          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums whitespace-nowrap shrink-0">
            {formatHeaderDate(todayIso)}
          </span>
          <button
            type="button"
            onClick={handleToggle}
            aria-expanded={isEditorOpen}
            className="inline-flex items-center justify-center px-gutter-md py-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-100 whitespace-nowrap shrink-0"
          >
            Edit daily goal
          </button>
        </div>
      </div>

      {isEditorOpen && (
        <div className="border-t border-light-outline-variant bg-light-surface-container-low">
          <form
            onSubmit={handleSubmit}
            className="max-w-4xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-md flex flex-wrap items-end justify-between gap-gutter-md"
          >
            <label className="flex flex-col gap-gutter-xs w-full sm:w-56">
              <span className="font-label text-label-md text-light-on-surface">
                Daily study goal (hours)
              </span>
              <input
                type="number"
                min={0.5}
                max={16}
                step={0.5}
                value={goalDraft}
                onChange={(e) => setGoalDraft(e.target.value)}
                autoFocus
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-xs font-mono text-mono-md text-light-on-surface tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
              {errorMessage && (
                <span className="font-body text-body-sm text-light-error">
                  {errorMessage}
                </span>
              )}
            </label>
            <div className="flex items-center gap-gutter-sm">
              <button
                type="button"
                onClick={() => setIsEditorOpen(false)}
                className="inline-flex items-center justify-center px-gutter-md py-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-md hover:bg-light-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-100 whitespace-nowrap shrink-0"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center justify-center px-gutter-md py-gutter-xs rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-100 whitespace-nowrap shrink-0"
              >
                Update goal
              </button>
            </div>
          </form>
        </div>
      )}
    </header>
  );
}
