'use client';
import type { Ctx } from './App';
import { Badge, Cards } from './ui';
import CalendarGrid from './CalendarGrid';
import History from './History';
import { summarize } from '../lib/stats';

export default function TeacherPage({ ctx, id }: { ctx: Ctx; id: number }) {
  const { data, sem, admin, go } = ctx;
  const teacher = data.teachers.find((t) => t.id === id);
  if (!teacher) return <p>Teacher not found.</p>;
  const entries = data.entries.filter((e) => e.semester_id === sem.id && e.teacher_id === id);
  const [row] = summarize([teacher], entries);
  return (
    <>
      <button onClick={() => go({ page: 'dashboard' })}>← Back to dashboard</button>
      <h1>{teacher.name} <Badge status={row.status} /></h1>
      <p>{teacher.designation || 'No designation'}{admin && ` · ID ${teacher.employee_id || '—'} · ${teacher.phone || 'no phone'}`}</p>
      <Cards rows={[row]} />
      <section className="panel"><h2>Semester calendar</h2><CalendarGrid sem={sem} days={data.days} entries={entries} /></section>
      <section className="panel"><h2>Entry history</h2><History ctx={ctx} entries={entries} /></section>
    </>
  );
}
