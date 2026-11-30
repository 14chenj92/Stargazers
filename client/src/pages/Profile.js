import React from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { useQuery } from '@apollo/client';
import StarForm from '../components/StarForm';
import StarList from '../components/StarList';
import LoginPrompt from '../components/LoginPrompt';
import { Skeletons, ErrorNotice } from '../components/Status';
import { QUERY_USER, QUERY_ME } from '../utils/queries';
import Auth from '../utils/auth';

const Profile = () => {
  const { username } = useParams();
  const loggedIn = Auth.loggedIn();
  const isMe = loggedIn && Auth.getProfile().data.username === username;
  const { loading, error, data } = useQuery(username ? QUERY_USER : QUERY_ME, {
    variables: username ? { username } : undefined,
    skip: isMe || (!username && !loggedIn),
  });

  if (isMe) return <Navigate to="/me" replace />;

  const user = username ? data?.user : data?.me;
  let body;
  if (!username && !loggedIn) body = <LoginPrompt action="see your profile" />;
  else if (loading) body = <Skeletons />;
  else if (error) body = <ErrorNotice>We couldn't load this profile. Please try again later.</ErrorNotice>;
  else if (!user) body = <p>We couldn't find that stargazer.</p>;
  else body = <StarList thoughts={user.thoughts} title="Stars seen" />;

  return (
    <main className="narrow">
      <h1 className="mb-4">{username ? `${username}'s profile` : 'Your profile'}</h1>
      {!username && loggedIn && <StarForm />}
      {body}
    </main>
  );
};

export default Profile;
