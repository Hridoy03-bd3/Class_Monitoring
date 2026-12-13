import { createClient } from '@supabase/supabase-js';
import type { Api, Data, Entry, Teacher } from './types';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const configured = Boolean(url && key);
// Placeholders let the site build before Supabase is connected.
export const supabase = createClient(url || 'https://setup-needed.supabase.co', key || 'setup-needed');

function check<T>({ data, error }: { data: T; error: { message: string } | null }): T {
  if (error) throw new Error(error.message);
  return data;
}

/** Supabase returns at most 1000 rows per request, so read in pages. */
async function all<T>(table: string, order: string[]): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; ; from += 1000) {
    let q = supabase.from(table).select('*');
    for (const col of order) q = q.order(col);
    const page = check(await q.range(from, from + 999)) as T[];
    out.push(...page);
    if (page.length < 1000) return out;
  }
}

export const supabaseApi = (admin: boolean): Api => ({
  async load() {
    const [semesters, teachers, entries, days] = await Promise.all([
      all('semesters', ['id']), all<Teacher>('teachers', ['id']), all<Entry>('entries', ['id']), all('calendar_days', ['semester_id', 'day']),
    ]);
    if (admin) {
      const priv = await all<{ teacher_id: number; employee_id: string; phone: string }>('teacher_private', ['teacher_id']);
      for (const t of teachers) {
        const p = priv.find((x) => x.teacher_id === t.id);
        t.employee_id = p?.employee_id; t.phone = p?.phone;
      }
    }
    return { semesters, teachers, entries, days } as Data;
  },
  async addEntry(e) { check(await supabase.from('entries').insert(e)); },
  async deleteEntry(id) { check(await supabase.from('entries').delete().eq('id', id)); },
  async saveTeacher({ id, name, initial, designation, is_active, employee_id, phone }) {
    const row = { name, initial, designation, is_active };
    const saved = check(id
      ? await supabase.from('teachers').update(row).eq('id', id).select('id').single()
      : await supabase.from('teachers').insert(row).select('id').single()) as { id: number };
    check(await supabase.from('teacher_private').upsert({ teacher_id: saved.id, employee_id, phone }));
  },
  async addSemester(s) { check(await supabase.from('semesters').insert(s)); },
  async setCurrent(id) {
    check(await supabase.from('semesters').update({ is_current: true }).eq('id', id));
    check(await supabase.from('semesters').update({ is_current: false }).neq('id', id));
  },
  async setDays(days) { check(await supabase.from('calendar_days').upsert(days)); },
});
