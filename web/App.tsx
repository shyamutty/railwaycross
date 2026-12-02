import { useMemo, useState } from 'react';
import config from '../data/crossing.json';
import observations from '../data/observations.json';
import type { Observation } from './types';

const items = observations as Observation[];

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
}

export default function App() {
  const [filter, setFilter] = useState('all');
  const visible = useMemo(() => filter === 'all' ? items : items.filter(x => x.event === filter), [filter]);
  return <main className="page">
    <header className="hero">
      <div className="eyebrow">COMMUNITY RAILWAY INFORMATION</div>
      <h1>{config.name}</h1>
      <p>{config.locality}, {config.city}</p>
      <span className="status">Live feed not connected</span>
    </header>

    <section className="notice" role="note">
      <strong>Safety first</strong>
      <p>This dashboard is informational only. It does not show verified live train positions or gate status. Always follow railway signals, barriers and staff instructions. Never cross a closed gate.</p>
    </section>

    <section className="grid">
      <article className="panel">
        <h2>Crossing details</h2>
        <dl>
          <dt>Reference</dt><dd>{config.crossingReference}</dd>
          <dt>Reference status</dt><dd>{config.referenceStatus}</dd>
          <dt>Coordinates</dt><dd>{config.coordinates.latitude ?? 'Not verified'}, {config.coordinates.longitude ?? 'Not verified'}</dd>
        </dl>
      </article>
      <article className="panel">
        <h2>Data availability</h2>
        <p className="large">No live railway feed</p>
        <p className="muted">The project currently contains a schema and sample format only. No train schedule or gate prediction is published.</p>
      </article>
    </section>

    <section className="panel">
      <div className="section-heading">
        <div><h2>Community observations</h2><p className="muted">Clearly labelled sample records; not current crossing status.</p></div>
        <label>Filter <select value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="all">All events</option><option value="unknown">Unknown</option>
          <option value="gate_closed">Gate closed</option><option value="gate_open">Gate open</option><option value="train_passed">Train passed</option>
        </select></label>
      </div>
      {visible.length === 0 ? <p>No observations match this filter.</p> : <div className="table-wrap"><table>
        <thead><tr><th>Observed at</th><th>Event</th><th>Source</th><th>Confidence</th></tr></thead>
        <tbody>{visible.map(item => <tr key={item.id}><td>{formatDate(item.observedAt)}</td><td>{item.event.replaceAll('_', ' ')}</td><td>{item.source}</td><td>{item.confidence}</td></tr>)}</tbody>
      </table></div>}
    </section>

    <footer><p>Independent community project · <a href="https://github.com/shyamutty/railwaycross">Source code on GitHub</a></p><p>Last dashboard build displays repository sample data, not real-time status.</p></footer>
  </main>;
}