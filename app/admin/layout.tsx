'use client';

import React from 'react';
import AdminAuthProvider, { useAdminAuth } from './AdminAuthProvider';
import AdminLogin from './login/AdminLoginForm';
import AdminSidebar from './AdminSidebar';

function AdminGate({ children }: { children: React.ReactNode }) {
  const { authenticated, loading } = useAdminAuth();

  if (loading) {
    return (
      <div className="admin-loading-screen">
        <div className="admin-loading-spinner" />
        <p>Loading...</p>
      </div>
    );
  }

  if (!authenticated) {
    return <AdminLogin />;
  }

  return (
    <div className="admin-shell">
      <AdminSidebar />
      <main className="admin-main">
        {children}
      </main>
    </div>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin-wrapper">
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
      <div className="admin-body">
        <AdminAuthProvider>
          <AdminGate>{children}</AdminGate>
        </AdminAuthProvider>

        <style>{`
          /* ===== Admin Design System ===== */
          *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

          .admin-body {
            font-family: 'Inter', system-ui, -apple-system, sans-serif;
            background: #0a0e1a;
            color: #e2e8f0;
            min-height: 100vh;
            overflow-x: hidden;
          }

          /* Loading Screen */
          .admin-loading-screen {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            gap: 16px;
            color: #94a3b8;
          }
          .admin-loading-spinner {
            width: 40px; height: 40px;
            border: 3px solid #1e293b;
            border-top-color: #f59e0b;
            border-radius: 50%;
            animation: admin-spin 0.8s linear infinite;
          }
          @keyframes admin-spin { to { transform: rotate(360deg); } }

          /* Shell Layout */
          .admin-shell {
            display: flex;
            min-height: 100vh;
          }

          .admin-main {
            flex: 1;
            min-width: 0;
            padding: 32px;
            margin-left: 260px;
            transition: margin-left 0.3s ease;
          }

          @media (max-width: 1024px) {
            .admin-main {
              margin-left: 0;
              padding: 24px 16px;
            }
          }

          /* Shared Card */
          .admin-card {
            background: rgba(15, 23, 42, 0.8);
            border: 1px solid rgba(248, 250, 252, 0.06);
            border-radius: 16px;
            backdrop-filter: blur(12px);
            padding: 24px;
          }

          /* Buttons */
          .admin-btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            padding: 10px 20px;
            border-radius: 10px;
            font-weight: 600;
            font-size: 14px;
            cursor: pointer;
            border: none;
            transition: all 0.2s ease;
            font-family: inherit;
          }
          .admin-btn:disabled {
            opacity: 0.5;
            cursor: not-allowed;
          }

          .admin-btn-primary {
            background: linear-gradient(135deg, #f59e0b, #d97706);
            color: #0f172a;
          }
          .admin-btn-primary:hover:not(:disabled) {
            background: linear-gradient(135deg, #fbbf24, #f59e0b);
            transform: translateY(-1px);
            box-shadow: 0 4px 16px rgba(245, 158, 11, 0.3);
          }

          .admin-btn-secondary {
            background: rgba(248, 250, 252, 0.06);
            color: #94a3b8;
            border: 1px solid rgba(248, 250, 252, 0.1);
          }
          .admin-btn-secondary:hover:not(:disabled) {
            background: rgba(248, 250, 252, 0.1);
            color: #e2e8f0;
          }

          .admin-btn-danger {
            background: rgba(239, 68, 68, 0.15);
            color: #f87171;
            border: 1px solid rgba(239, 68, 68, 0.2);
          }
          .admin-btn-danger:hover:not(:disabled) {
            background: rgba(239, 68, 68, 0.25);
          }

          .admin-btn-sm { padding: 6px 14px; font-size: 13px; border-radius: 8px; }

          /* Inputs */
          .admin-input {
            width: 100%;
            padding: 10px 14px;
            background: rgba(15, 23, 42, 0.6);
            border: 1px solid rgba(248, 250, 252, 0.1);
            border-radius: 10px;
            color: #e2e8f0;
            font-size: 14px;
            font-family: inherit;
            transition: border-color 0.2s, box-shadow 0.2s;
          }
          .admin-input:focus {
            outline: none;
            border-color: #f59e0b;
            box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.1);
          }
          .admin-input::placeholder { color: #475569; }

          .admin-select {
            width: 100%;
            padding: 10px 14px;
            background: rgba(15, 23, 42, 0.6);
            border: 1px solid rgba(248, 250, 252, 0.1);
            border-radius: 10px;
            color: #e2e8f0;
            font-size: 14px;
            font-family: inherit;
            cursor: pointer;
            appearance: none;
          }
          .admin-select:focus {
            outline: none;
            border-color: #f59e0b;
          }

          .admin-label {
            display: block;
            font-size: 13px;
            font-weight: 600;
            color: #94a3b8;
            margin-bottom: 6px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }

          /* Table */
          .admin-table-wrap {
            overflow-x: auto;
            border-radius: 12px;
            border: 1px solid rgba(248, 250, 252, 0.06);
          }
          .admin-table {
            width: 100%;
            border-collapse: collapse;
          }
          .admin-table th {
            text-align: left;
            padding: 14px 16px;
            font-size: 12px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.8px;
            color: #64748b;
            background: rgba(15, 23, 42, 0.6);
            border-bottom: 1px solid rgba(248, 250, 252, 0.06);
            white-space: nowrap;
          }
          .admin-table td {
            padding: 12px 16px;
            font-size: 14px;
            border-bottom: 1px solid rgba(248, 250, 252, 0.04);
            vertical-align: middle;
          }
          .admin-table tr:hover td {
            background: rgba(248, 250, 252, 0.02);
          }

          /* Pagination */
          .admin-pagination {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 4px;
            margin-top: 24px;
          }
          .admin-page-btn {
            min-width: 36px;
            height: 36px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            border-radius: 8px;
            font-size: 14px;
            font-weight: 500;
            cursor: pointer;
            border: 1px solid rgba(248, 250, 252, 0.08);
            background: transparent;
            color: #94a3b8;
            transition: all 0.15s;
            font-family: inherit;
          }
          .admin-page-btn:hover {
            background: rgba(248, 250, 252, 0.05);
            color: #e2e8f0;
          }
          .admin-page-btn.active {
            background: linear-gradient(135deg, #f59e0b, #d97706);
            color: #0f172a;
            border-color: transparent;
            font-weight: 700;
          }
          .admin-page-btn:disabled {
            opacity: 0.3;
            cursor: not-allowed;
          }

          /* Badge */
          .admin-badge {
            display: inline-block;
            padding: 3px 10px;
            border-radius: 20px;
            font-size: 11px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }
          .admin-badge-amber {
            background: rgba(245, 158, 11, 0.15);
            color: #fbbf24;
          }
          .admin-badge-emerald {
            background: rgba(16, 185, 129, 0.15);
            color: #34d399;
          }
          .admin-badge-blue {
            background: rgba(59, 130, 246, 0.15);
            color: #60a5fa;
          }
          .admin-badge-red {
            background: rgba(239, 68, 68, 0.15);
            color: #f87171;
          }

          /* Stat Card */
          .admin-stat-card {
            background: rgba(15, 23, 42, 0.7);
            border: 1px solid rgba(248, 250, 252, 0.06);
            border-radius: 16px;
            padding: 24px;
            backdrop-filter: blur(12px);
          }
          .admin-stat-value {
            font-size: 32px;
            font-weight: 800;
            background: linear-gradient(135deg, #f59e0b, #fbbf24);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
          }
          .admin-stat-label {
            font-size: 13px;
            color: #64748b;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-top: 4px;
          }

          /* Page header */
          .admin-page-header {
            margin-bottom: 32px;
          }
          .admin-page-title {
            font-size: 28px;
            font-weight: 800;
            color: #f8fafc;
            margin-bottom: 4px;
          }
          .admin-page-subtitle {
            font-size: 15px;
            color: #64748b;
          }

          /* Modal / Dialog */
          .admin-modal-overlay {
            position: fixed;
            inset: 0;
            background: rgba(0, 0, 0, 0.7);
            backdrop-filter: blur(4px);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 1000;
            padding: 24px;
          }
          .admin-modal {
            background: #0f172a;
            border: 1px solid rgba(248, 250, 252, 0.08);
            border-radius: 20px;
            padding: 32px;
            max-width: 600px;
            width: 100%;
            max-height: 90vh;
            overflow-y: auto;
          }
          .admin-modal-title {
            font-size: 22px;
            font-weight: 700;
            margin-bottom: 20px;
          }

          /* Thumbnail */
          .admin-thumb {
            width: 48px;
            height: 48px;
            object-fit: cover;
            border-radius: 8px;
            border: 1px solid rgba(248, 250, 252, 0.08);
          }

          /* Toast */
          .admin-toast {
            position: fixed;
            bottom: 24px;
            right: 24px;
            padding: 14px 20px;
            border-radius: 12px;
            font-size: 14px;
            font-weight: 600;
            z-index: 9999;
            animation: admin-toast-in 0.3s ease;
          }
          .admin-toast-success {
            background: rgba(16, 185, 129, 0.15);
            border: 1px solid rgba(16, 185, 129, 0.3);
            color: #34d399;
          }
          .admin-toast-error {
            background: rgba(239, 68, 68, 0.15);
            border: 1px solid rgba(239, 68, 68, 0.3);
            color: #f87171;
          }
          @keyframes admin-toast-in {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }

          /* Scrollbar */
          .admin-body::-webkit-scrollbar { width: 6px; }
          .admin-body::-webkit-scrollbar-track { background: transparent; }
          .admin-body::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 3px; }
        `}</style>
      </div>
    </div>
  );
}
