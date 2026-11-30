import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const LoginPrompt = ({ action }) => {
  const state = { from: useLocation().pathname };
  return (
    <p className="mb-0">
      <Link to="/login" state={state}>Log in</Link> or <Link to="/signup" state={state}>sign up</Link> to {action}.
    </p>
  );
};

export default LoginPrompt;
