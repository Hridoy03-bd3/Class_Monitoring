import type { Row, Status } from '../lib/stats';

const tone: Record<Status, string> = { 'Action needed': 'red', 'Makeup planned': 'amber', 'Made up': 'green', 'All clear': 'green' };
export const Badge = ({ status }: { status: Status }) => <span className={'badge ' + tone[status]}>{status}</span>;

export function Cards({ rows }: { rows: Row[] }) {
  const total = (k: 'missed' | 'planned' | 'conducted' | 'due') => rows.reduce((a, r) => a + r[k], 0);
  return (
    <section className="cards">
      {(['missed', 'planned', 'conducted', 'due'] as const).map((k) => (
        <div key={k} className={'card ' + k}>
          <span>{{ missed: 'Classes missed', planned: 'Makeup planned', conducted: 'Makeup conducted', due: 'Classes due' }[k]}</span>
          <b>{total(k)}</b>
        </div>
      ))}
    </section>
  );
}
