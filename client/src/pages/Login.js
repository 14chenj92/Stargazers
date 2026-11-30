import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import AuthForm from '../components/AuthForm';

const Login = () => {
  const { state } = useLocation();
  return (
    <main>
      <div className="panel auth-panel">
        <h1>Log in</h1>
        <AuthForm mode="login" destination={state?.from || '/'} />
        <p className="mt-3 mb-0">New here? <Link to="/signup" state={state}>Create an account</Link></p>
      </div>
    </main>
  );
};

export default Login;
