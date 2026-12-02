import React, { useState } from 'react';
import { useMutation } from '@apollo/client';
import { ADD_USER, LOGIN_USER } from '../utils/mutations';
import DemoButton from './DemoButton';
import { ErrorNotice } from './Status';
import Auth from '../utils/auth';

const friendly = (message) =>
  message.includes('E11000') ? 'That username or email is already in use.' : message;

const AuthForm = ({ mode, idPrefix = mode, destination = '/' }) => {
  const signup = mode === 'signup';
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [submit, { error, loading }] = useMutation(signup ? ADD_USER : LOGIN_USER);

  const handleChange = ({ target }) => setForm({ ...form, [target.name]: target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    const { username, email, password } = form;
    try {
      const { data } = await submit({
        variables: signup ? { username, email, password } : { email, password },
      });
      Auth.login((signup ? data.addUser : data.login).token, destination);
    } catch {
      // `error` from useMutation is shown below; keep what was typed.
    }
  };

  const fields = [
    ...(signup ? [['username', 'Username', 'text', 'username']] : []),
    ['email', 'Email', 'email', 'email'],
    ['password', 'Password', 'password', signup ? 'new-password' : 'current-password'],
  ];

  return (
    <form onSubmit={handleSubmit}>
      {fields.map(([name, label, type, autoComplete]) => (
        <div className="field" key={name}>
          <label htmlFor={`${idPrefix}-${name}`}>{label}</label>
          <input
            id={`${idPrefix}-${name}`}
            name={name}
            type={type}
            autoComplete={autoComplete}
            required
            minLength={signup && name === 'password' ? 5 : undefined}
            value={form[name]}
            onChange={handleChange}
          />
        </div>
      ))}
      {error && <ErrorNotice>{friendly(error.message)}</ErrorNotice>}
      <button className="sg-btn block" type="submit" disabled={loading}>
        {loading ? 'Please wait…' : signup ? 'Create account' : 'Log in'}
      </button>
      {!signup && <div className="mt-2"><DemoButton className="sg-btn ghost block" /></div>}
    </form>
  );
};

export default AuthForm;
