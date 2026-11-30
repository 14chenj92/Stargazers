import React, { useState } from 'react';
import { useMutation } from '@apollo/client';
import LoginPrompt from './LoginPrompt';
import { ErrorNotice } from './Status';
import { ADD_THOUGHT } from '../utils/mutations';
import { QUERY_THOUGHTS, QUERY_ME } from '../utils/queries';
import Auth from '../utils/auth';

const StarForm = () => {
  const [title, setTitle] = useState('');
  const [thoughtText, setThoughtText] = useState('');
  const [addThought, { error, loading }] = useMutation(ADD_THOUGHT, {
    update(cache, { data: { addThought: added } }) {
      // Either query may not be cached yet; returning undefined leaves it alone.
      cache.updateQuery({ query: QUERY_THOUGHTS }, (data) =>
        data ? { thoughts: [added, ...data.thoughts] } : undefined
      );
      cache.updateQuery({ query: QUERY_ME }, (data) =>
        data?.me ? { me: { ...data.me, thoughts: [...data.me.thoughts, added] } } : undefined
      );
    },
  });

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      await addThought({ variables: { title: title.trim(), thoughtText: thoughtText.trim() } });
      setTitle('');
      setThoughtText('');
    } catch {
      // `error` from useMutation is shown below.
    }
  };

  return (
    <section className="panel mb-4">
      <h2>What stars did you see?</h2>
      {Auth.loggedIn() ? (
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="star-title">Title</label>
            <input id="star-title" required value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="star-text">Description</label>
            <textarea id="star-text" required maxLength={280} aria-describedby="star-count" value={thoughtText} onChange={(e) => setThoughtText(e.target.value)} />
            <span id="star-count" className="hint">{thoughtText.length}/280</span>
          </div>
          {error && <ErrorNotice>{error.message}</ErrorNotice>}
          <button className="sg-btn" type="submit" disabled={loading || !title.trim() || !thoughtText.trim()}>
            {loading ? 'Posting…' : 'Post star'}
          </button>
        </form>
      ) : (
        <LoginPrompt action="post a star" />
      )}
    </section>
  );
};

export default StarForm;
