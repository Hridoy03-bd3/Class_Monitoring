'use client';
import { useCallback, useEffect, useState } from 'react';
import type { Api, Data, Semester } from '../lib/types';
import Dashboard from './Dashboard';
import TeacherPage from './TeacherPage';
import CalendarPage from './CalendarPage';
import AddEntry from './AddEntry';
import Manage from './Manage';

export type View = { page: 'dashboard' | 'calendar' | 'add' | 'manage' } | { page: 'teacher'; id: number };
export type Ctx = { data: Data; sem: Semester; admin: boolean; go: (v: View) => void; run: (job: () => Promise<void>, done?: string) => Promise<boolean>; api: Api; showCsv: (name: string, text: string) => void };

export default function App({ api, admin, showCsv, header }: { api: Api; admin: boolean; showCsv: Ctx['showCsv']; header?: React.ReactNode }) {
  const [data, setData] = useState<Data | null>(null);
  const [view, setView] = useState<View>({ page: 'dashboard' });
  const [semId, setSemId] = useState<number | null>(null);
  const [msg, setMsg] = useState<{ text: string; bad?: boolean } | null>(null);

  const reload = useCallback(async () => setData(await api.load()), [api]);
  useEffect(() => { reload().catch((e) => setMsg({ text: e.message, bad: true })); }, [reload]);

  const run: Ctx['run'] = async (job, done = 'Saved') => {
    try { await job(); await reload(); setMsg({ text: done }); return true; }
    catch (e) { setMsg({ text: (e as Error).message, bad: true }); return false; }
  };

  const go = (v: View) => { setView(v); setMsg(null); window.scrollTo(0, 0); };
  const sem = data && (data.semesters.find((s) => s.id === semId) ?? data.semesters.find((s) => s.is_current) ?? data.semesters[0]);
  const page = !admin && (view.page === 'add' || view.page === 'manage') ? 'dashboard' : view.page;
  const tabs = [['dashboard', 'Dashboard'], ['calendar', 'Calendar'], ...(admin ? [['add', 'Add entry'], ['manage', 'Manage']] : [])] as const;

  return (
    <>
      <header className="top">
        <div><strong>Class Monitoring</strong><span>FBE, Daffodil International University</span></div>
        {header}
      </header>
      <nav className="tabs">
        {tabs.map(([key, label]) => (
          <button key={key} className={page === key ? 'on' : ''} onClick={() => go({ page: key as 'dashboard' })}>{label}</button>
        ))}
        {data && sem && (
          <select aria-label="Semester" value={sem.id} onChange={(e) => setSemId(Number(e.target.value))}>
            {data.semesters.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        )}
      </nav>
      <main>
        {msg && <p role="status" className={msg.bad ? 'msg bad' : 'msg'}>{msg.text}</p>}
        {!data ? <p>Loading…</p> : !sem ? <p>No semester yet. Add one in the database.</p> : (() => {
          const ctx: Ctx = { data, sem, admin, go, run, api, showCsv };
          if (view.page === 'teacher') return <TeacherPage ctx={ctx} id={view.id} />;
          if (page === 'calendar') return <CalendarPage ctx={ctx} />;
          if (page === 'add') return <AddEntry ctx={ctx} />;
          if (page === 'manage') return <Manage ctx={ctx} />;
          return <Dashboard ctx={ctx} />;
        })()}
      </main>
    </>
  );
}
