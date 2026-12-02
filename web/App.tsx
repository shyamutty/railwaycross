import timings from '../data/train-timings.json';

type TrainTiming = {
  trainNumber: string;
  trainName: string;
  trainType?: string;
  fromStation: string;
  departureTime: string;
  toStation: string;
  arrivalTime: string;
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
          <h2>Train timings</h2>
          <p className="muted">Scheduled services in both directions</p>
        </div>
        <span className="count">{entries.length} services</span>
      </div>
      {entries.length === 0 ? (
        <div className="empty">
          <div className="empty-icon">🕒</div>
          <h3>Timetable is being refreshed</h3>
          <p>Verified train timings will appear here after the RailRadar schedule sync completes.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Train</th><th>Number</th><th>From</th><th>Departs</th><th>To</th><th>Arrives</th><th>Days</th></tr></thead>
            <tbody>{entries.map((train, index) => (
              <tr key={train.trainNumber + '-' + train.fromStation + '-' + index}>
                <td><strong>{train.trainName}</strong><div className="muted">{train.trainType || ''}</div></td>
                <td>{train.trainNumber}</td>
                <td>{train.fromStation}</td>
                <td className="time">{train.departureTime}</td>
                <td>{train.toStation}</td>
                <td className="time">{train.arrivalTime}</td>
                <td>{train.days}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </section>

    <section className="notice" role="note">
      <strong>Travel information only</strong>
      <p>Timings can change due to operational conditions. Confirm important journeys with official railway sources. Live train location is informational and must not be used for safety decisions.</p>
    </section>

    <footer>Personal use · Timetable and live status are refreshed automatically</footer>
  </main>;
}
