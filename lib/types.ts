export type Kind = 'missed' | 'planned' | 'conducted';
export type DayKind = 'class' | 'holiday' | 'mid' | 'final';
export type Semester = { id: number; name: string; starts_on: string; ends_on: string; is_current: boolean };
export type Teacher = { id: number; name: string; initial: string | null; designation: string | null; is_active: boolean; employee_id?: string | null; phone?: string | null };
export type Entry = { id: number; semester_id: number; teacher_id: number; entry_date: string; kind: Kind; classes: number; note: string | null; created_by?: string | null };
export type Day = { semester_id: number; day: string; week_no: number | null; kind: DayKind };
export type Data = { semesters: Semester[]; teachers: Teacher[]; entries: Entry[]; days: Day[] };

// The screens only talk to this. The live site uses Supabase, the test page uses memory.
export type Api = {
  load(): Promise<Data>;
  addEntry(e: Omit<Entry, 'id'>): Promise<void>;
  deleteEntry(id: number): Promise<void>;
  saveTeacher(t: Omit<Teacher, 'id'> & { id?: number }): Promise<void>;
  addSemester(s: Omit<Semester, 'id' | 'is_current'>): Promise<void>;
  setCurrent(id: number): Promise<void>;
  setDays(days: Day[]): Promise<void>;
};
