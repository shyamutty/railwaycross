import timings from '../data/train-timings.json';

type TrainTiming = {
  trainNumber: string;
  trainName: string;
  scheduledTime: string;
  direction: string;
  days: string;
  source: string;
  lastVerifiedAt: string;
};

const entries = timings as TrainTiming[];

export default function App() {
  return <main className="page">
    <header className="hero">
      <div className="eyebrow">PERSONAL RAILWAY DASHBOARD</div>
      <h1>Train Timings</h1>
      <p>A simple timetable for everyday planning</p>
    </header>

    <section className="panel">
      <div className="section-heading">
        <div>
          <h2>Upcoming train timings</h2>
          <p className="muted">Verified timetable entries</p>
        </div>
        <span className="count">{entries.length} trains</span>
      </div>
      {entries.length === 0 ? (
        <div className="empty">
          <div className="empty-icon">🕒</div>
          <h3>No timings added yet</h3>
          <p>Add verified train timings to <code>data/train-timings.json</code>. The dashboard will display them here.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Train</th><th>Number</th><th>Time</th><th>Days</th><th>Direction</th></tr></thead>
            <tbody>{entries.map(train => (
              <tr key={train.trainNumber}>
                <td><strong>{train.trainName}</strong></td>
                <td>{train.trainNumber}</td>
                <td className="time">{train.scheduledTime}</td>
                <td>{train.days}</td>
                <td>{train.direction}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </section>

    <section className="notice" role="note">
      <strong>Travel information only</strong>
      <p>Timings can change due to operational conditions. Confirm important journeys with official railway sources. Train location data does not indicate whether a railway gate is open or safe to cross.</p>
    </section>

    <footer>Personal use · Last updated when the timetable data is changed</footer>
  </main>;
}
