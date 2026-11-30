import React from 'react';
import { Link } from 'react-router-dom';
import { useMutation } from '@apollo/client';
import { REMOVE_THOUGHT } from '../utils/mutations';
import DeleteButton from './DeleteButton';
import { ErrorNotice } from './Status';
import Auth from '../utils/auth';
import '../styles/Stars.css';

const StarCard = ({ thought, single = false, onDeleted }) => {
  const Heading = single ? 'h1' : 'h3';
  const mine = Auth.loggedIn() && Auth.getProfile().data.username === thought.thoughtAuthor;
  const count = thought.comments?.length || 0;
  const [removeThought, { loading, error, client }] = useMutation(REMOVE_THOUGHT);

  const handleDelete = async () => {
    try {
      await removeThought({ variables: { thoughtId: thought._id } });
      // Leave the page first so it doesn't refetch the star being evicted.
      if (onDeleted) onDeleted();
      const { cache } = client;
      cache.evict({ id: cache.identify({ __typename: 'Thought', _id: thought._id }) });
      cache.gc();
    } catch {
      // `error` from useMutation is shown below.
    }
  };

  return (
    <article className="panel star-card">
      <Heading>{thought.title || 'Untitled star'}</Heading>
      <p className="hint">
        <Link to={`/profiles/${encodeURIComponent(thought.thoughtAuthor)}`}>{thought.thoughtAuthor}</Link> · {thought.createdAt}
      </p>
      <p className="star-text">{thought.thoughtText}</p>
      {error && <ErrorNotice>We couldn't delete this star. Please try again.</ErrorNotice>}
      <div className="actions">
        {!single && (
          <Link className="sg-btn ghost" to={`/thoughts/${thought._id}`}>
            {count === 1 ? '1 comment' : `${count} comments`}
          </Link>
        )}
        {mine && <DeleteButton label={`Delete ${thought.title || 'star'}`} onDelete={handleDelete} disabled={loading} />}
      </div>
    </article>
  );
};

export default StarCard;
