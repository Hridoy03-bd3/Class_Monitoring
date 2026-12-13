'use client';
import { useState } from 'react';
import type { Ctx } from './App';
import type { DayKind, Teacher } from '../lib/types';
import { eachDay } from '../lib/stats';

const blank = { id: undefined as number | undefined, name: '', initial: '', designation: '', employee_id: '', phone: '', is_active: true };

export default function Manage({ ctx: { data, sem, run, api } }: { ctx: Ctx }) {
  const [t, setT] = useState(blank);
  const [s, setS] = useState({ name: '', starts_on: '', ends_on: '' });
  const [d, setD] = useState({ from: '', to: '', week: '', kind: 'class' as DayKind });

  const edit = (x: Teacher) => setT({ id: x.id, name: x.name, initial: x.initial ?? '', designation: x.designation ?? '', employee_id: x.employee_id ?? '', phone: x.phone ?? '', is_active: x.is_active });
  const field = (key: 'name' | 'initial' | 'designation' | 'employee_id' | 'phone', label: string) => (
    <label>{label}<input required={key === 'name'} value={t[key]} onChange={(e) => setT({ ...t, [key]: e.target.value })} /></label>
  );

  return (
    <>
      <section className="panel">
        <h2>{t.id ? 'Edit teacher' : 'Add teacher'}</h2>
        <form className="form" onSubmit={async (e) => { e.preventDefault(); if (await run(() => api.saveTeacher(t), 'Teacher saved')) setT(blank); }}>
          {field('name', 'Name')}{field('initial', 'Initial')}{field('designation', 'Designation')}{field('employee_id', 'Employee ID')}{field('phone', 'Phone')}
          <label className="check"><input type="checkbox" checked={t.is_active} onChange={(e) => setT({ ...t, is_active: e.target.checked })} /> Active</label>
          <button className="primary">Save teacher</button>
          {t.id && <button type="button" onClick={() => setT(blank)}>Cancel</button>}
        </form>
        <details><summary>All teachers ({data.teachers.length})</summary>
          <ul className="list">{data.teachers.map((x) => <li key={x.id}>{x.name}{x.is_active ? '' : ' (inactive)'} <button onClick={() => { edit(x); window.scrollTo(0, 0); }}>Edit</button></li>)}</ul>
        </details>
      </section>

      <section className="panel">
        <h2>Semesters</h2>
        <ul className="list">{data.semesters.map((x) => (
          <li key={x.id}>{x.name}: {x.starts_on} to {x.ends_on} {x.is_current ? <b>Current</b> : <button onClick={() => run(() => api.setCurrent(x.id))}>Make current</button>}</li>
        ))}</ul>
        <form className="form" onSubmit={async (e) => { e.preventDefault(); if (await run(() => api.addSemester(s), 'Semester added')) setS({ name: '', starts_on: '', ends_on: '' }); }}>
          <label>Name<input required placeholder="Summer 2027" value={s.name} onChange={(e) => setS({ ...s, name: e.target.value })} /></label>
          <label>Starts<input type="date" required value={s.starts_on} onChange={(e) => setS({ ...s, starts_on: e.target.value })} /></label>
          <label>Ends<input type="date" required min={s.starts_on} value={s.ends_on} onChange={(e) => setS({ ...s, ends_on: e.target.value })} /></label>
          <button className="primary">Add semester</button>
        </form>
      </section>

      <section className="panel">
        <h2>Academic calendar for {sem.name}</h2>
        <p>Mark a date or a range as class, holiday, mid-term or final.</p>
        <form className="form" onSubmit={(e) => {
          e.preventDefault();
          run(() => api.setDays(eachDay(d.from, d.to || d.from).map((day) => ({ semester_id: sem.id, day, kind: d.kind, week_no: d.week === '' ? null : Number(d.week) }))), 'Calendar updated');
        }}>
          <label>From<input type="date" required min={sem.starts_on} max={sem.ends_on} value={d.from} onChange={(e) => setD({ ...d, from: e.target.value })} /></label>
          <label>To<input type="date" min={d.from || sem.starts_on} max={sem.ends_on} value={d.to} onChange={(e) => setD({ ...d, to: e.target.value })} /></label>
          <label>Week number<input type="number" min={0} max={20} value={d.week} onChange={(e) => setD({ ...d, week: e.target.value })} /></label>
          <label>Type
            <select value={d.kind} onChange={(e) => setD({ ...d, kind: e.target.value as DayKind })}>
              <option value="class">Class day</option><option value="holiday">Holiday</option><option value="mid">Mid-term</option><option value="final">Final</option>
            </select>
          </label>
          <button className="primary">Apply</button>
        </form>
      </section>
    </>
  );
}
