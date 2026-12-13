import { useState } from 'react';
import type { Ctx } from './App';
import type { Entry } from '../lib/types';
import { nice } from '../lib/stats';

export default function History({ ctx: { data, admin, run, api }, entries, names }: { ctx: Ctx; entries: Entry[]; names?: boolean }) {
  const [asked, setAsked] = useState(0); // second click confirms a delete
  if (!entries.length) return <p>No entries.</p>;
  return (
    <div className="scroll">
      <table>
        <thead><tr><th>Date</th>{names && <th>Teacher</th>}<th>Type</th><th className="num">Classes</th><th>Note</th>{admin && <th />}</tr></thead>
        <tbody>
          {[...entries].sort((a, b) => b.entry_date.localeCompare(a.entry_date) || b.id - a.id).map((e) => (
            <tr key={e.id}>
              <td>{nice(e.entry_date)}</td>
              {names && <td>{data.teachers.find((t) => t.id === e.teacher_id)?.name}</td>}
              <td>{{ missed: 'Missed', planned: 'Makeup planned', conducted: 'Makeup conducted' }[e.kind]}</td>
              <td className="num">{e.classes}</td>
              <td>{e.note}</td>
              {admin && <td><button onClick={() => (asked === e.id ? run(() => api.deleteEntry(e.id), 'Entry deleted') : setAsked(e.id))}>{asked === e.id ? 'Confirm delete' : 'Delete'}</button></td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
