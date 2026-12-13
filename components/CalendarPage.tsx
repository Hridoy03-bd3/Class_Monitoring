'use client';
import { useState } from 'react';
import type { Ctx } from './App';
import CalendarGrid from './CalendarGrid';
import History from './History';
import { nice } from '../lib/stats';

export default function CalendarPage({ ctx }: { ctx: Ctx }) {
  const { data, sem } = ctx;
  const [picked, setPicked] = useState('');
  const entries = data.entries.filter((e) => e.semester_id === sem.id);
  return (
    <>
      <section className="panel"><h2>{sem.name} calendar</h2><CalendarGrid sem={sem} days={data.days} entries={entries} picked={picked} onPick={setPicked} /></section>
      <section className="panel">
        <h2>{picked ? `Entries on ${nice(picked)}` : 'Click a date to see its entries'}</h2>
        {picked && <History ctx={ctx} entries={entries.filter((e) => e.entry_date === picked)} names />}
      </section>
    </>
  );
}
