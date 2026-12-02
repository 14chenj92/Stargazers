import React from 'react';
import { useMutation } from '@apollo/client';
import { ErrorNotice } from './Status';
import { DEMO_LOGIN } from '../utils/mutations';
import Auth from '../utils/auth';

const DemoButton = ({ className = 'sg-btn ghost' }) => {
  const [enter, { loading, error }] = useMutation(DEMO_LOGIN);

  const handleClick = async () => {
    try {
      const { data } = await enter();
      Auth.login(data.demoLogin.token, '/log');
    } catch {
      // `error` from useMutation is shown below.
    }
  };

  return (
    <>
      <button type="button" className={className} disabled={loading} onClick={handleClick}>
        {loading ? 'Opening…' : 'Try the demo'}
      </button>
      {error && <ErrorNotice>The demo isn't available right now. Please try again in a minute.</ErrorNotice>}
    </>
  );
};

export default DemoButton;
