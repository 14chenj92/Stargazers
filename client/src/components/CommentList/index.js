import React from 'react';
import { Link } from 'react-router-dom';
import { useMutation } from '@apollo/client';
import DeleteButton from '../DeleteButton';
import { ErrorNotice } from '../Status';
import { REMOVE_COMMENT } from '../../utils/mutations';
import Auth from '../../utils/auth';

const CommentList = ({ thoughtId, comments = [] }) => {
  const [removeComment, { loading, error }] = useMutation(REMOVE_COMMENT);
  const me = Auth.loggedIn() ? Auth.getProfile().data.username : null;

  const handleDelete = async (commentId) => {
    try {
      await removeComment({ variables: { thoughtId, commentId } });
    } catch {
      // `error` from useMutation is shown below.
    }
  };

  return (
    <section>
      <h2>Comments</h2>
      {error && <ErrorNotice>We couldn't delete that comment. Please try again.</ErrorNotice>}
      {!comments.length && <p className="lede">No comments yet.</p>}
      {comments.map((comment) => (
        <article key={comment._id} className="comment">
          <p className="hint mb-1">
            <Link to={`/profiles/${encodeURIComponent(comment.commentAuthor)}`}>{comment.commentAuthor}</Link> · {comment.createdAt}
          </p>
          <p className="star-text">{comment.commentText}</p>
          {me === comment.commentAuthor && (
            <DeleteButton label="Delete comment" disabled={loading} onDelete={() => handleDelete(comment._id)} />
          )}
        </article>
      ))}
    </section>
  );
};

export default CommentList;
