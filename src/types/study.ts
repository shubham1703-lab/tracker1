export interface StudyEntry {
  id: string;
  date: string; // YYYY-MM-DD in local time
  subject: string;
  hours: number;
  note: string;
}

export interface DayTotal {
  iso: string;
  label: string;
  shortDate: string;
  hours: number;
  metGoal: boolean;
  isToday: boolean;
}

export interface SubjectTotal {
  subject: string;
  hours: number;
  percentage: number;
}
