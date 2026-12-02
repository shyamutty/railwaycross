import { useEffect, useMemo, useState } from 'react';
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
};

type LiveTrain = {
  trainNumber: string;
  fetchedAt: string;
  payload?: {
    success?: boolean;
    data?: {
      status?: string;
      isLive?: boolean;
      trackingMode?: string;
      delayMinutes?: number;
      lastUpdatedAt?: string;
      currentLocation?: { stationName?: string; stationCode?: string; status?: string };
      nextHalt?: { stationName?: string; stationCode?: string };
      route?: Array<{
        stationCode?: string;
        stationName?: string;
        scheduledArrival?: string;
        actualArrival?: string;
        delayArrival?: number;
      }>;
    };
  };
  error?: string;
};

const entries = timings as TrainTiming[];
const API_URL = import.meta.env.VITE_RAILRADAR_WORKER_URL as string | undefined;
const WINDOW_MINUTES = 4 * 60;
const TIME_ZONE = 'Asia/Kolkata';

function bengaluruClock() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: TIME_ZONE, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  }).formatToParts(new Date());
  const get = (type: string) => parts.find(part => part.type === type)?.value ?? '';
  return { weekday: get('weekday'), minute: Number(get('hour')) * 60 + Number(get('minute')) };
}

function runsToday(days: string, weekday: string) {
  if (!days || days.toLowerCase() === 'daily') return true;
  return days.toLowerCase().includes(weekday.toLowerCase());
}

function minutesOf(time: string) {
  const match = /^(\\d{1,2}):(\\d{2})$/.exec(time);
  return match ? Number(match[1]) * 60 + Number(match[2]) : -1;
}

function relevantTrains(now = bengaluruClock()) {
  return entries.map(train => {
    const departure = minutesOf(train.departureTime);
    const arrival = minutesOf(train.arrivalTime);
    let untilDeparture = (departure - now.minute + 1440) % 1440;
    const duration = (arrival - departure + 1440) % 1440;
    const currentlyOnSection = duration > 0 && ((now.minute - departure + 1440) % 1440) < duration;
    if (currentlyOnSection) untilDeparture = 0;
    return { train, untilDeparture, currentlyOnSection };
  }).filter(item =>
    runsToday(item.train.days, now.weekday) &&
    (item.currentlyOnSection || item.untilDeparture <= WINDOW_MINUTES)
  ).sort((a, b) => a.untilDeparture - b.untilDeparture);
}

function formatStamp(value: string) {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: TIME_ZONE, dateStyle: 'medium', timeStyle: 'short'
  }).format(new Date(value));
}

function liveSummary(snapshot: LiveTrain | undefined, destinationCode: string) {
  const data = snapshot?.payload?.data;
  if (!data) return null;
  const train = data.route?.find(stop =>
    stop.stationCode === (snapshot?.trainNumber === '66584' || snapshot?.trainNumber === '16530' ? 'BYPL' : 'BLRR')
  );
  const expected = train?.actualArrival || train?.scheduledArrival;
  return { data, expected };
}

export default function App() {
  const [live, setLive] = useState<Record<string, LiveTrain>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [checkedAt, setCheckedAt] = useState('');

  const relevant = useMemo(() => relevantTrains(), []);
  const trainNumbers = useMemo(() => [...new Set(relevant.map(item => item.train.trainNumber))], [relevant]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (trainNumbers.length === 0) {
        setLoading(false);
        setCheckedAt(new Date().toISOString());
        return;
      }
      if (!API_URL) {
        setError('Live service is not connected yet. The secure RailRadar Worker URL must be configured in the site deployment.');
        setLoading(false);
        return;
      }
      try {
        const response = await fetch(API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ trainNumbers })
        });
        if (!response.ok) throw new Error(`Live service returned HTTP ${response.status}.`);
        const result = await response.json() as { snapshots?: LiveTrain[]; error?: string };
        if (result.error) throw new Error(result.error);
        const next: Record<string, LiveTrain> = {};
        for (const snapshot of result.snapshots ?? []) next[snapshot.trainNumber] = snapshot;
        if (!cancelled) {
          setLive(next);
          setCheckedAt(new Date().toISOString());
        }
      } catch (reason) {
        if (!cancelled) setError(reason instanceof Error ? reason.message : 'Unable to fetch live train information.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => { cancelled = true; };
  }, [trainNumbers]);

  const clock = bengaluruClock();
  return <main className="page">
    <header className="hero">
      <div className="eyebrow">PERSONAL RAILWAY DASHBOARD</div>
      <h1>Train Timings</h1>
      <p>Baiyyappanahalli ↔ Belandur Road · {clock.weekday} · Bengaluru time</p>
    </header>

    <section className="panel">
      <div className="section-heading">
        <div>
          <h2>Upcoming trains</h2>
          <p className="muted">Services scheduled in the next 4 hours, including trains currently on this section</p>
        </div>
        <span className="count">{relevant.length} services</span>
      </div>
      <div className="fetch-status" aria-live="polite">
        {loading ? 'Fetching live information from RailRadar…' :
          checkedAt ? `Checked on page load: ${formatStamp(checkedAt)}` : 'Live information not checked'}
      </div>
      {error && <div className="error" role="alert">{error}</div>}
      {relevant.length === 0 ? (
        <div className="empty">
          <div className="empty-icon">🕒</div>
          <h3>No trains expected in the next 4 hours</h3>
          <p>The schedule will be checked again when you reload this page.</p>
        </div>
      ) : (
        <div className="train-list">
          {relevant.map(({ train, currentlyOnSection }) => {
            const snapshot = live[train.trainNumber];
            const summary = liveSummary(snapshot, train.toStation);
            const data = summary?.data;
            return <article className="train-card" key={train.trainNumber + train.fromStation}>
              <div className="train-main">
                <div>
                  <div className="train-name">{train.trainName}</div>
                  <div className="muted">{train.trainNumber} · {train.trainType || 'Train'} · {train.direction}</div>
                </div>
                <span className={data?.status === 'running' ? 'status status-live' : 'status'}>
                  {loading ? 'Loading' : data?.status || (snapshot?.error ? 'Unavailable' : 'Scheduled')}
                </span>
              </div>
              <div className="journey-times">
                <div><span>{train.fromStation}</span><strong>{train.departureTime}</strong></div>
                <div className="journey-arrow">→</div>
                <div><span>{train.toStation}</span><strong>{train.arrivalTime}</strong></div>
              </div>
              {currentlyOnSection && <div className="live-line">Train is within the station pair's scheduled running window.</div>}
              {data && <div className="live-details">
                <span><b>Current location:</b> {data.currentLocation?.stationName || data.currentLocation?.stationCode || 'Not reported'}</span>
                <span><b>Next station:</b> {data.nextHalt?.stationName || data.nextHalt?.stationCode || 'Not available'}</span>
                <span><b>Delay:</b> {typeof data.delayMinutes === 'number' ? `${data.delayMinutes} min` : 'Not available'}</span>
                {summary?.expected && <span><b>Expected arrival:</b> {formatStamp(summary.expected)}</span>}
                <span className="muted">Tracking: {data.trackingMode || (data.isLive ? 'Live' : 'Schedule only')}</span>
              </div>}
              {snapshot?.error && <div className="muted">Live status unavailable: {snapshot.error}</div>}
              {!loading && !data && !snapshot?.error && <div className="muted">No live status returned for this train.</div>}
            </article>;
          })}
        </div>
      )}
    </section>

    <section className="notice" role="note">
      <strong>Travel information only</strong>
      <p>Live information is fetched once when this page loads. Reload the page to fetch again. No background polling is performed. Train GPS/status is not a railway gate signal and must never be used to decide whether it is safe to cross.</p>
    </section>
    <footer>Personal use · RailRadar live status · Asia/Kolkata</footer>
  </main>;
}
