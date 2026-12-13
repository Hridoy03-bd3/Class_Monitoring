import type { Day, Entry, Semester, Teacher } from './types';

export const STATUSES = ['Action needed', 'Makeup planned', 'Made up', 'All clear'] as const;
export type Status = (typeof STATUSES)[number];
export type Row = Teacher & { missed: number; planned: number; conducted: number; due: number; status: Status };

export function summarize(teachers: Teacher[], entries: Entry[]): Row[] {
  return teachers.map((t) => {
    const sum = { missed: 0, planned: 0, conducted: 0 };
    for (const e of entries) if (e.teacher_id === t.id) sum[e.kind] += e.classes;
    const due = Math.max(sum.missed - sum.conducted, 0);
    const status: Status =
      sum.missed === 0 && sum.conducted === 0 ? 'All clear'
      : due === 0 ? 'Made up'
      : sum.planned >= sum.missed ? 'Makeup planned'
      : 'Action needed';
    return { ...t, ...sum, due, status };
  });
}

const DAY = 86400000;
export const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
export const eachDay = (from: string, to: string) => {
  const out: string[] = [];
  for (let t = Date.parse(from); t <= Date.parse(to); t += DAY) out.push(iso(t));
  return out;
};
/** Week number from the academic calendar, otherwise counted from the semester start. */
export function weekOf(date: string, sem: Semester, days: Day[]) {
  const set = days.find((d) => d.semester_id === sem.id && d.day === date)?.week_no;
  return set ?? Math.floor((Date.parse(date) - Date.parse(sem.starts_on)) / DAY / 7) + 1;
}
export const nice = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
export const monthName = (m: string) => new Date(m + '-01').toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });

export function toCsv(rows: (string | number | null | undefined)[][]) {
  return rows.map((r) => r.map((v) => {
    let s = String(v ?? '');
    if (/^[=+\-@]/.test(s)) s = "'" + s; // stops Excel running it as a formula
    return `"${s.replace(/"/g, '""')}"`;
  }).join(',')).join('\n');
}
