import React from 'react';
import { useMutation } from '@apollo/client';
import DeleteButton from './DeleteButton';
import MoonIcon from './MoonIcon';
import Thumbnail from './Thumbnail';
import { ErrorNotice } from './Status';
import { CONDITIONS, EQUIPMENT, VISIBILITY, constellationName } from '../utils/skyLog';
import { REMOVE_ENTRY } from '../utils/mutations';
import { LOG_STATS, MY_ENTRIES } from '../utils/queries';

// A constellation is found once it's logged when it could have been seen.
const COUNTS = ['UP', 'LOW'];

export const EntryView = ({ entry, children }) => {
  const { constellation, observedAt, place, latitude, conditions, equipment, notes, sky } = entry;
  const below = sky.visibility === 'BELOW_HORIZON';
  return (
    <article className="panel entry-card">
      <Thumbnail id={constellation} size={72} />
      <div className="entry-body">
        <h3>{constellationName(constellation)}</h3>
        <p className="hint">
          {new Date(observedAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })} · {place}
        </p>
        {notes && <p className="entry-notes">{notes}</p>}
        <ul className="entry-tags">
          <li><MoonIcon phase={sky.moonFraction} south={latitude < 0} /> {sky.moonPhase}, {sky.moonIllumination}%</li>
          <li className={sky.visibility === 'UP' ? '' : 'warn'}>
            {VISIBILITY[sky.visibility]}{!below && ` · ${sky.altitude}° ${sky.direction}`}
          </li>
          {!COUNTS.includes(sky.visibility) && <li className="warn">Doesn't count toward 88</li>}
          <li>{CONDITIONS[conditions]}</li>
          <li>{EQUIPMENT[equipment]}</li>
        </ul>
        {children}
      </div>
    </article>
  );
};

const EntryCard = ({ entry, readOnly, onEdit, onRemoved }) => {
  const [remove, { loading, error }] = useMutation(REMOVE_ENTRY, {
    refetchQueries: [MY_ENTRIES, LOG_STATS],
    awaitRefetchQueries: true,
  });
  const name = constellationName(entry.constellation);

  const handleDelete = async () => {
    try {
      await remove({ variables: { id: entry._id } });
    } catch {
      return; // `error` from useMutation is shown below.
    }
    onRemoved();
  };

  if (readOnly) return <EntryView entry={entry} />;

  return (
    <EntryView entry={entry}>
      {error && <ErrorNotice>{error.graphQLErrors.length ? error.message : "We couldn't delete this entry. Please try again."}</ErrorNotice>}
      <div className="actions">
        <button type="button" className="sg-btn ghost" aria-label={`Edit ${name} entry`} onClick={() => onEdit(entry)}>Edit</button>
        <DeleteButton label={`Delete ${name} entry`} disabled={loading} onDelete={handleDelete} />
      </div>
    </EntryView>
  );
};

export default EntryCard;
