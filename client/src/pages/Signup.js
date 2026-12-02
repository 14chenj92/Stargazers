import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import AuthForm from '../components/AuthForm';

const Signup = () => {
  const { state } = useLocation();
  return (
    <main>
      <div className="panel auth-panel">
        <h1>Create an account</h1>
        <AuthForm mode="signup" destination={state?.from || '/'} />
        <p className="mt-3 mb-0">Already have an account? <Link to="/login" state={state}>Log in</Link></p>
      </div>
    </main>
  );
};

export default Signup;
