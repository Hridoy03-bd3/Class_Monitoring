'use client';
import { useState } from 'react';
import type { Ctx } from './App';
import type { Kind } from '../lib/types';
import History from './History';
import { iso } from '../lib/stats';

export default function AddEntry({ ctx }: { ctx: Ctx }) {
  const { data, sem, run, api } = ctx;
  const today = iso(Date.now() + 6 * 3600000); // Dhaka date
  const [teacher, setTeacher] = useState('');
  const [date, setDate] = useState(today >= sem.starts_on && today <= sem.ends_on ? today : sem.starts_on);
  const [kind, setKind] = useState<Kind>('missed');
  const [classes, setClasses] = useState('1');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const ok = await run(() => api.addEntry({ semester_id: sem.id, teacher_id: Number(teacher), entry_date: date, kind, classes: Number(classes), note: note.trim() || null }), 'Entry added');
    if (ok) { setNote(''); setClasses('1'); }
    setBusy(false);
  }

  return (
    <>
      <section className="panel">
        <h2>Add entry to {sem.name}</h2>
        <form className="form" onSubmit={save}>
          <label>Teacher
            <select required value={teacher} onChange={(e) => setTeacher(e.target.value)}>
              <option value="">Choose a teacher</option>
              {data.teachers.filter((t) => t.is_active).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </label>
          <label>Date<input type="date" required min={sem.starts_on} max={sem.ends_on} value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <label>Type
            <select value={kind} onChange={(e) => setKind(e.target.value as Kind)}>
              <option value="missed">Missed class</option><option value="planned">Makeup planned</option><option value="conducted">Makeup conducted</option>
            </select>
          </label>
          <label>Number of classes<input type="number" required min={1} max={10} value={classes} onChange={(e) => setClasses(e.target.value)} /></label>
          <label className="wide">Note (optional)<input maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} /></label>
          <button className="primary" disabled={busy}>Save entry</button>
        </form>
      </section>
      <section className="panel"><h2>Latest entries</h2>
        <History ctx={ctx} names entries={data.entries.filter((e) => e.semester_id === sem.id).sort((a, b) => b.id - a.id).slice(0, 10)} />
      </section>
    </>
  );
}
