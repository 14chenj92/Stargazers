import React from 'react';
import { Spinner } from 'react-bootstrap';

export const Loading = ({ label = 'Loading…' }) => (
  <div className="text-center p-4" role="status">
    <Spinner animation="border" aria-hidden="true" style={{ color: 'var(--main-color)' }} />
    <p className="mt-2 mb-0">{label}</p>
  </div>
);

export const Skeletons = () => (
  <div role="status" aria-label="Loading">
    <div className="skeleton" />
    <div className="skeleton" />
  </div>
);

export const ErrorNotice = ({ children }) => (
  <div className="notice error" role="alert">{children}</div>
);
