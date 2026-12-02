import React, { useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { useQuery } from '@apollo/client';
import DemoButton from '../components/DemoButton';
import EntryCard, { EntryView } from '../components/EntryCard';
import EntryForm from '../components/EntryForm';
import ProgressRing from '../components/ProgressRing';
import { ErrorNotice, Skeletons } from '../components/Status';
import constellations from '../utils/constellations';
import { constellationName } from '../utils/skyLog';
import { LOG_STATS, MY_ENTRIES } from '../utils/queries';
import Auth from '../utils/auth';
import '../styles/Generator.css';
import '../styles/SkyLog.css';

const PAGE = 20;

const EXAMPLE = {
  constellation: 'ori',
  observedAt: '2026-01-26T05:00:00.000Z',
  place: 'San Francisco',
  latitude: 37.7749,
  conditions: 'CLEAR',
  equipment: 'BINOCULARS',
  notes: 'Crisp and clear. Found the nebula below the belt.',
  sky: { altitude: 59, direction: 'S', visibility: 'UP', moonPhase: 'First Quarter', moonFraction: 0.25, moonIllumination: 50 },
};

const Intro = () => {
  const { pathname, search } = useLocation();
  const state = { from: pathname + search };
  return (
    <>
      <section className="panel log-intro">
        <h2>Keep track of what you find</h2>
        <p>Log the constellations you see. We work out the moon, how high it was, and whether it was really up.</p>
        <div className="actions">
          <DemoButton className="sg-btn" />
          <Link className="sg-btn ghost" to="/signup" state={state}>Start your log</Link>
          <Link className="sg-btn ghost" to="/login" state={state}>Log in</Link>
        </div>
      </section>
      <h2 className="mt-4">An example entry</h2>
      <EntryView entry={EXAMPLE} />
    </>
  );
};

const busiest = (months) => {
  const top = months.reduce((best, month) => (month.count > best.count ? month : best));
  const [year, month] = top.month.split('-').map(Number);
  return new Date(year, month - 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
};

const Stats = ({ stats }) => (
  <section className="panel log-stats" aria-label="Your progress">
    <ProgressRing value={stats.found.length} total={88} />
    <dl className="facts">
      <div><dt>Entries</dt><dd>{stats.total}</dd></div>
      {stats.mostSeen && <div><dt>Most seen</dt><dd>{constellationName(stats.mostSeen.constellation)} ({stats.mostSeen.count})</dd></div>}
      {stats.byMonth.length > 0 && <div><dt>Busiest month</dt><dd>{busiest(stats.byMonth)}</dd></div>}
    </dl>
  </section>
);

const MyLog = () => {
  const [offset, setOffset] = useState(0);
  // Star Charts links here with ?new=<constellation>.
  const [params, setParams] = useSearchParams();
  const wanted = constellations.some(([id]) => id === params.get('new')) ? params.get('new') : null;
  const [editing, setEditing] = useState(wanted ? 'new' : null); // an entry, 'new', or null
  const demo = Auth.isDemo();
  const headingRef = useRef(null);
  const stats = useQuery(LOG_STATS, { fetchPolicy: 'cache-and-network' });
  const list = useQuery(MY_ENTRIES, { variables: { limit: PAGE, offset }, fetchPolicy: 'cache-and-network' });

  const error = stats.error || list.error;
  if (error) {
    const expired = error.graphQLErrors.some(({ extensions }) => extensions?.code === 'UNAUTHENTICATED');
    return <ErrorNotice>{expired ? 'Your session has ended. Please log in again.' : "We couldn't load your log. Please try again later."}</ErrorNotice>;
  }
  if (!stats.data || !list.data) return <Skeletons />;

  const { total } = stats.data.logStats;
  const entries = list.data.myEntries;

  const close = () => {
    setEditing(null);
    if (params.has('new')) setParams({}, { replace: true });
    headingRef.current.focus();
  };

  const saved = () => {
    if (editing === 'new') setOffset(0);
    close();
  };

  // Deleting the only entry on the last page would leave an empty page.
  const removed = () => {
    if (entries.length === 1 && offset > 0) setOffset(offset - PAGE);
  };

  return (
    <>
      {demo && (
        <div className="notice log-demo">
          <span>You're exploring the demo log. It's read-only, so look around freely.</span>
          <button type="button" className="sg-btn ghost" onClick={() => Auth.leaveDemo()}>Start your own</button>
        </div>
      )}
      <Stats stats={stats.data.logStats} />
      <div className="log-heading">
        <h2 ref={headingRef} tabIndex={-1}>Your entries</h2>
        {!editing && <button type="button" className="sg-btn" onClick={() => setEditing('new')}>New entry</button>}
      </div>
      {editing && (
        <EntryForm
          key={editing === 'new' ? 'new' : editing._id}
          entry={editing === 'new' ? null : editing}
          constellation={wanted || undefined}
          readOnly={demo}
          onDone={saved}
          onCancel={close}
        />
      )}
      {!total && !editing && <p className="lede">Nothing here yet. Step outside, find a constellation and add your first entry.</p>}
      {entries.map((entry) => <EntryCard key={entry._id} entry={entry} readOnly={demo} onEdit={setEditing} onRemoved={removed} />)}
      {total > PAGE && (
        <nav className="log-pages" aria-label="Entries">
          <button type="button" className="sg-btn ghost" disabled={offset === 0} onClick={() => setOffset(Math.max(0, offset - PAGE))}>← Newer</button>
          <span className="hint">{offset + 1}–{Math.min(offset + PAGE, total)} of {total}</span>
          <button type="button" className="sg-btn ghost" disabled={offset + PAGE >= total} onClick={() => setOffset(offset + PAGE)}>Older →</button>
        </nav>
      )}
    </>
  );
};

const SkyLog = () => (
  <main className="narrow">
    <h1>Sky Log</h1>
    <p className="lede">Your private journal of the night sky.</p>
    {Auth.loggedIn() ? <MyLog /> : <Intro />}
  </main>
);

export default SkyLog;
