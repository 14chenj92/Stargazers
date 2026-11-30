import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@apollo/client';
import StarCard from '../components/StarCard';
import CommentList from '../components/CommentList';
import CommentForm from '../components/CommentForm';
import { Skeletons, ErrorNotice } from '../components/Status';
import { QUERY_SINGLE_THOUGHT } from '../utils/queries';

const SingleStar = () => {
  const { thoughtId } = useParams();
  const navigate = useNavigate();
  const { loading, error, data } = useQuery(QUERY_SINGLE_THOUGHT, { variables: { thoughtId } });
  const thought = data?.thought;

  return (
    <main className="narrow">
      <p><Link to="/stars">← All stars</Link></p>
      {loading ? <Skeletons /> : error ? (
        <ErrorNotice>We couldn't load this star.</ErrorNotice>
      ) : !thought ? (
        <p>This star doesn't exist or was deleted.</p>
      ) : (
        <>
          <StarCard thought={thought} single onDeleted={() => navigate('/stars')} />
          <CommentList thoughtId={thought._id} comments={thought.comments} />
          <CommentForm thoughtId={thought._id} />
        </>
      )}
    </main>
  );
};

export default SingleStar;
