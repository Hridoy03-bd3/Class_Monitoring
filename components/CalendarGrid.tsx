import type { Day, Entry, Semester } from '../lib/types';
import { eachDay, monthName } from '../lib/stats';

export default function CalendarGrid({ sem, days, entries, picked, onPick }: { sem: Semester; days: Day[]; entries: Entry[]; picked?: string; onPick?: (d: string) => void }) {
  const all = eachDay(sem.starts_on, sem.ends_on);
  const months = [...new Set(all.map((d) => d.slice(0, 7)))];
  return (
    <>
      <p className="legend"><span className="holiday">Holiday</span><span className="mid">Mid-term</span><span className="final">Final</span><span className="hit">Number = classes missed</span></p>
      <div className="months">
        {months.map((m) => {
          const list = all.filter((d) => d.startsWith(m));
          const blank = (new Date(list[0]).getUTCDay() + 1) % 7; // week starts Saturday
          return (
            <div key={m} className="month">
              <h3>{monthName(m)}</h3>
              <div className="grid">
                {['Sa', 'Su', 'Mo', 'Tu', 'We', 'Th', 'Fr'].map((w) => <span key={w} className="dow">{w}</span>)}
                {Array.from({ length: blank }, (_, i) => <span key={i} />)}
                {list.map((d) => {
                  const kind = days.find((x) => x.semester_id === sem.id && x.day === d)?.kind ?? 'class';
                  const n = entries.filter((e) => e.entry_date === d && e.kind === 'missed').reduce((a, e) => a + e.classes, 0);
                  return (
                    <button key={d} className={`${kind} ${n ? 'hit' : ''} ${picked === d ? 'picked' : ''}`} onClick={() => onPick?.(d)} aria-label={`${d}, ${kind}, ${n} missed`}>
                      {Number(d.slice(8))}{n > 0 && <b>{n}</b>}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
