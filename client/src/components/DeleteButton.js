import React, { useEffect, useRef, useState } from 'react';

// The deleted item takes the focused button with it, so move focus to the page heading.
const focusHeading = () => {
  const heading = document.querySelector('main h1');
  if (!heading) return;
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
};

// Two-step delete so a stray click can't remove anything.
const DeleteButton = ({ label, onDelete, disabled }) => {
  const [confirming, setConfirming] = useState(false);
  const confirmRef = useRef(null);
  const deleteRef = useRef(null);
  const started = useRef(false);

  // Keep keyboard focus here as the buttons swap, but don't take it on first render.
  useEffect(() => {
    if (!started.current) return;
    (confirming ? confirmRef : deleteRef).current.focus();
  }, [confirming]);

  const toggle = (value) => {
    started.current = true;
    setConfirming(value);
  };

  const handleDelete = async (event) => {
    const button = event.currentTarget;
    await onDelete();
    setTimeout(() => {
      if (!button.isConnected) focusHeading();
    });
  };

  return confirming ? (
    <span className="actions">
      <button type="button" ref={confirmRef} className="sg-btn danger" aria-label={`Confirm: ${label}`} disabled={disabled} onClick={handleDelete}>Confirm delete</button>
      <button type="button" className="sg-btn ghost" disabled={disabled} onClick={() => toggle(false)}>Cancel</button>
    </span>
  ) : (
    <button type="button" ref={deleteRef} className="sg-btn ghost" aria-label={label} onClick={() => toggle(true)}>Delete</button>
  );
};

export default DeleteButton;
