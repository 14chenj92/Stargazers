import React, { useState } from 'react';
import { useMutation } from '@apollo/client';
import LoginPrompt from '../LoginPrompt';
import { ErrorNotice } from '../Status';
import { ADD_COMMENT } from '../../utils/mutations';
import Auth from '../../utils/auth';

const CommentForm = ({ thoughtId }) => {
  const [commentText, setCommentText] = useState('');
  const [addComment, { error, loading }] = useMutation(ADD_COMMENT);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      await addComment({ variables: { thoughtId, commentText: commentText.trim() } });
      setCommentText('');
    } catch {
      // `error` from useMutation is shown below.
    }
  };

  return (
    <section className="panel mt-4">
      <h2>Add a comment</h2>
      {Auth.loggedIn() ? (
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="comment-text">Your thoughts on this star</label>
            <textarea id="comment-text" required maxLength={280} aria-describedby="comment-count" value={commentText} onChange={(e) => setCommentText(e.target.value)} />
            <span id="comment-count" className="hint">{commentText.length}/280</span>
          </div>
          {error && <ErrorNotice>{error.message}</ErrorNotice>}
          <button className="sg-btn" type="submit" disabled={loading || !commentText.trim()}>
            {loading ? 'Posting…' : 'Post comment'}
          </button>
        </form>
      ) : (
        <LoginPrompt action="comment" />
      )}
    </section>
  );
};

export default CommentForm;
