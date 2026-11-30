import React from 'react';
import { useQuery } from '@apollo/client';
import StarList from '../components/StarList';
import StarForm from '../components/StarForm';
import { Skeletons, ErrorNotice } from '../components/Status';
import { QUERY_THOUGHTS } from '../utils/queries';
import Auth from '../utils/auth';

const SeeStar = () => {
  const { loading, error, data } = useQuery(QUERY_THOUGHTS);
  return (
    <main className="narrow">
      <h1>Star Talk</h1>
      <p className="lede">Keep your eyes on the stars, and your feet on the ground.</p>
      {Auth.loggedIn() && <StarForm />}
      {loading ? <Skeletons /> : error ? (
        <ErrorNotice>We couldn't load star posts. Please try again later.</ErrorNotice>
      ) : (
        <StarList thoughts={data?.thoughts || []} />
      )}
      {!Auth.loggedIn() && <StarForm />}
    </main>
  );
};

export default SeeStar;
