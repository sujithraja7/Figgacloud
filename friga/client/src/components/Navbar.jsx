import React from 'react';
import { CheckSquare, LogOut } from 'lucide-react';
import useAuth from '../hooks/useAuth.js';

/**
 * Top navigation bar shown on the authenticated dashboard.
 */
const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* ── Brand ─────────────────────────────────────── */}
          <div className="flex items-center gap-2.5">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-600">
              <CheckSquare size={16} className="text-white" strokeWidth={2.5} />
            </div>
            <span className="text-base font-semibold text-slate-900 tracking-tight">
              TaskFlow
            </span>
          </div>

          {/* ── User info + logout ─────────────────────────── */}
          <div className="flex items-center gap-3">
            {/* Avatar */}
            {user?.picture ? (
              <img
                src={user.picture}
                alt={user.name || 'User avatar'}
                className="w-8 h-8 rounded-full border border-slate-200 object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div
                className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 text-sm font-semibold"
                aria-hidden="true"
              >
                {user?.name?.[0]?.toUpperCase() ?? 'U'}
              </div>
            )}

            {/* Name — hidden on very small screens */}
            {user?.name && (
              <span className="hidden sm:block text-sm font-medium text-slate-700 max-w-[160px] truncate">
                {user.name}
              </span>
            )}

            {/* Logout button */}
            <button
              onClick={logout}
              aria-label="Sign out"
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-600 rounded-lg border border-slate-200 hover:bg-slate-50 hover:text-slate-900 transition-colors focus-visible:outline-indigo-500"
            >
              <LogOut size={15} />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};

export default Navbar;
