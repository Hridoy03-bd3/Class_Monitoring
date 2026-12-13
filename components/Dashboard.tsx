'use client';
import { useState } from 'react';
import type { Ctx } from './App';
import { Badge, Cards } from './ui';
import { STATUSES, monthName, summarize, toCsv, weekOf, type Row } from '../lib/stats';

type Col = 'id' | 'name' | 'designation' | 'missed' | 'planned' | 'conducted' | 'due' | 'status';
const NUMBERS: Col[] = ['missed', 'planned', 'conducted', 'due'];

export default function Dashboard({ ctx: { data, sem, admin, go, showCsv } }: { ctx: Ctx }) {
  const [q, setQ] = useState('');
  const [desig, setDesig] = useState('');
  const [status, setStatus] = useState('');
  const [period, setPeriod] = useState('');
  const [sort, setSort] = useState<{ col: Col; dir: 1 | -1 }>({ col: 'due', dir: -1 });

  const inSem = data.entries.filter((e) => e.semester_id === sem.id);
  const months = [...new Set(inSem.map((e) => e.entry_date.slice(0, 7)))].sort();
  const weeks = [...new Set(inSem.map((e) => weekOf(e.entry_date, sem, data.days)))].sort((a, b) => a - b);
  const entries = inSem.filter((e) =>
    !period || (period[0] === 'w' ? weekOf(e.entry_date, sem, data.days) === Number(period.slice(1)) : e.entry_date.startsWith(period)));
  const active = data.teachers.filter((t) => t.is_active);
  const designations = [...new Set(active.map((t) => t.designation).filter(Boolean))] as string[];
  const needle = q.trim().toLowerCase();

  const rows = summarize(active, entries)
    .filter((r) => (!needle || `${r.name} ${r.initial ?? ''}`.toLowerCase().includes(needle))
      && (!desig || r.designation === desig) && (!status || r.status === status))
    .sort((a, b) => {
      const x = a[sort.col] ?? '', y = b[sort.col] ?? '';
      return (typeof x === 'number' ? x - (y as number) : String(x).localeCompare(String(y))) * sort.dir || a.id - b.id;
    });

  const byWeek = weeks.map((w) => ({
    w, n: inSem.filter((e) => e.kind === 'missed' && rows.some((r) => r.id === e.teacher_id) && weekOf(e.entry_date, sem, data.days) === w)
      .reduce((a, e) => a + e.classes, 0),
  }));
  const max = Math.max(1, ...byWeek.map((b) => b.n));

  const head = (col: Col, label: string) => (
    <th className={NUMBERS.includes(col) ? 'num' : ''}>
      <button onClick={() => setSort({ col, dir: sort.col === col ? (-sort.dir as 1 | -1) : NUMBERS.includes(col) ? -1 : 1 })}>
        {label}{sort.col === col ? (sort.dir === 1 ? ' ▲' : ' ▼') : ''}
      </button>
    </th>
  );
  const exportCsv = () => {
    const extra = (r: Row) => (admin ? [r.employee_id, r.phone] : []);
    showCsv(`${sem.name} summary.csv`, toCsv([
      ['SL', 'Name', 'Initial', 'Designation', 'Missed', 'Planned', 'Conducted', 'Due', 'Status', ...(admin ? ['Employee ID', 'Phone'] : [])],
      ...rows.map((r, i) => [i + 1, r.name, r.initial, r.designation, r.missed, r.planned, r.conducted, r.due, r.status, ...extra(r)]),
    ]));
  };

  return (
    <>
      <Cards rows={rows} />
      {byWeek.some((b) => b.n > 0) && (
        <section className="panel">
          <h2>Classes missed by week</h2>
          <div className="chart">
            {byWeek.map((b) => (
              <button key={b.w} title={`Week ${b.w}: ${b.n} missed`} onClick={() => setPeriod('w' + b.w)}>
                <em>{b.n}</em><i style={{ height: `${(b.n / max) * 90}px` }} /><span>W{b.w}</span>
              </button>
            ))}
          </div>
        </section>
      )}
      <section className="panel">
        <h2>All teachers <small>{rows.length} of {active.length}</small></h2>
        <div className="filters">
          <input placeholder="Search name or initial" value={q} onChange={(e) => setQ(e.target.value)} />
          <select value={desig} onChange={(e) => setDesig(e.target.value)}>
            <option value="">All designations</option>
            {designations.map((d) => <option key={d}>{d}</option>)}
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <select value={period} onChange={(e) => setPeriod(e.target.value)}>
            <option value="">Whole semester</option>
            {months.map((m) => <option key={m} value={m}>{monthName(m)}</option>)}
            {weeks.map((w) => <option key={w} value={'w' + w}>Week {w}</option>)}
          </select>
          <button onClick={() => { setQ(''); setDesig(''); setStatus(''); setPeriod(''); }}>Clear filters</button>
          <button onClick={exportCsv}>Export CSV</button>
        </div>
        <div className="scroll">
          <table className="stack">
            <thead><tr>
              <th>SL</th>{head('name', 'Name')}{head('designation', 'Designation')}{head('missed', 'Missed')}{head('planned', 'Planned')}
              {head('conducted', 'Conducted')}{head('due', 'Due')}{head('status', 'Status')}
              {admin && <><th>Employee ID</th><th>Phone</th></>}
            </tr></thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={r.id}>
                  <td data-label="SL">{i + 1}</td>
                  <td data-label="Name"><button className="link" onClick={() => go({ page: 'teacher', id: r.id })}>{r.name}{r.initial ? ` (${r.initial})` : ''}</button></td>
                  <td data-label="Designation">{r.designation || '—'}</td>
                  {(['missed', 'planned', 'conducted', 'due'] as const).map((k) => <td key={k} className="num" data-label={k[0].toUpperCase() + k.slice(1)}>{r[k]}</td>)}
                  <td data-label="Status"><Badge status={r.status} /></td>
                  {admin && <><td data-label="Employee ID">{r.employee_id || '—'}</td><td data-label="Phone">{r.phone || '—'}</td></>}
                </tr>
              ))}
              {!rows.length && <tr><td colSpan={10}>No teacher matches these filters.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
