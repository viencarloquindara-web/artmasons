'use client';

import React, { useState } from 'react';
import { useAdminAuth } from '../AdminAuthProvider';

export default function AdminLoginForm() {
  const { login } = useAdminAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const result = await login(username, password);
    if (!result.success) {
      setError(result.error || 'Invalid credentials');
    }
    setLoading(false);
  };

  return (
    <div className="login-container">
      <div className="login-card">
        {/* Logo */}
        <div className="login-logo">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2L2 7l10 5 10-5-10-5z" />
            <path d="M2 17l10 5 10-5" />
            <path d="M2 12l10 5 10-5" />
          </svg>
        </div>

        <h1 className="login-title">Art Masons</h1>
        <p className="login-subtitle">Admin Portal</p>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="login-field">
            <label className="admin-label">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="admin-input"
              placeholder="Enter username"
              autoComplete="username"
              required
            />
          </div>

          <div className="login-field">
            <label className="admin-label">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="admin-input"
              placeholder="Enter password"
              autoComplete="current-password"
              required
            />
          </div>

          {error && (
            <div className="login-error">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
              {error}
            </div>
          )}

          <button
            type="submit"
            className="admin-btn admin-btn-primary"
            disabled={loading}
            style={{ width: '100%', padding: '14px', fontSize: '15px', marginTop: 8 }}
          >
            {loading ? (
              <>
                <div className="admin-loading-spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />
                Signing in...
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </form>
      </div>

      <style>{`
        .login-container {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          background: 
            radial-gradient(ellipse at 20% 50%, rgba(245, 158, 11, 0.05) 0%, transparent 50%),
            radial-gradient(ellipse at 80% 50%, rgba(99, 102, 241, 0.05) 0%, transparent 50%),
            #0a0e1a;
        }
        .login-card {
          background: rgba(15, 23, 42, 0.7);
          border: 1px solid rgba(248, 250, 252, 0.06);
          border-radius: 24px;
          padding: 48px 40px;
          width: 100%;
          max-width: 420px;
          backdrop-filter: blur(20px);
          text-align: center;
        }
        .login-logo {
          width: 72px;
          height: 72px;
          margin: 0 auto 20px;
          border-radius: 20px;
          background: rgba(245, 158, 11, 0.08);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .login-title {
          font-size: 28px;
          font-weight: 800;
          color: #f8fafc;
          margin-bottom: 4px;
        }
        .login-subtitle {
          font-size: 15px;
          color: #64748b;
          margin-bottom: 32px;
        }
        .login-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
          text-align: left;
        }
        .login-field {
          display: flex;
          flex-direction: column;
        }
        .login-error {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px 16px;
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.2);
          border-radius: 10px;
          color: #f87171;
          font-size: 14px;
          font-weight: 500;
        }
      `}</style>
    </div>
  );
}
