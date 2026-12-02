import React, { useEffect, useRef, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useMutation } from '@apollo/client';
import DemoButton from '../components/DemoButton';
import { Loading } from '../components/Status';
import { DEMO_LOGIN } from '../utils/mutations';
import Auth from '../utils/auth';

// A link to share: opens the demo straight away, without replacing a real login.
const Demo = () => {
  const [loggedIn] = useState(() => Auth.loggedIn());
  const [enter, { error }] = useMutation(DEMO_LOGIN);
  const started = useRef(false);

  useEffect(() => {
    if (loggedIn || started.current) return;
    started.current = true;
    enter()
      .then(({ data }) => Auth.login(data.demoLogin.token, '/log'))
      .catch(() => {}); // `error` from useMutation is shown below.
  }, [enter, loggedIn]);

  if (loggedIn && Auth.isDemo()) return <Navigate to="/log" replace />;

  return (
    <main className="narrow">
      <h1>Demo</h1>
      {loggedIn && <p>You're already logged in. Log out to see the demo, or go to <Link to="/log">your log</Link>.</p>}
      {!loggedIn && !error && <Loading label="Opening the demo…" />}
      {error && (
        <>
          <p>The demo isn't available right now. The rest of the site still works.</p>
          <DemoButton className="sg-btn" />
        </>
      )}
    </main>
  );
};

export default Demo;
