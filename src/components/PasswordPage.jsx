import React, { useState } from 'react';

function PasswordPage({ onSubmit, errorMessage }) {
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);

    try {
      await onSubmit(password);
    } finally {
      setSubmitting(false);
      setPassword('');
    }
  };

  return (
    <div className="password-page">
      <div className="password-card">
        <h1>Access Required</h1>
        <p>Enter the password to load the game.</p>

        <form className="password-form" onSubmit={handleSubmit}>
          <label className="password-label" htmlFor="password-input">
            Password
          </label>
          <input
            id="password-input"
            className="password-input"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            disabled={submitting}
            required
          />

          {errorMessage ? <p className="password-error">{errorMessage}</p> : null}

          <button type="submit" className="action-button" disabled={submitting}>
            {submitting ? 'Checking...' : 'Enter'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default PasswordPage;
