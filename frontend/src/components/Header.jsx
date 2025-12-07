import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, ArrowLeft, Menu } from 'lucide-react';
import useUserStore from '../store/userStore';

export default function Header({ title, subtitle, showBack, onBack, onToggleSidebar }) {
  const navigate = useNavigate();
  const { user, logout } = useUserStore();

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-gradient-to-r from-gray-900/80 via-gray-800/80 to-gray-900/80 border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 py-3">
          <div className="flex items-center gap-4">
            {showBack ? (
              <button
                onClick={onBack || (() => navigate(-1))}
                aria-label="Back"
                className="btn btn-secondary p-2"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            ) : onToggleSidebar ? (
              <button
                onClick={onToggleSidebar}
                aria-label="Open menu"
                className="btn btn-secondary p-2 sm:hidden"
              >
                <Menu className="w-5 h-5" />
              </button>
            ) : (
              <div className="flex-shrink-0">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold text-lg shadow-lg glow">
                  ES
                </div>
              </div>
            )}

            <div className="block">
              <div className="text-sm sm:text-base font-bold gradient-text truncate">{title || 'EduSurf'}</div>
              {subtitle && <div className="text-xs text-gray-400 truncate">{subtitle}</div>}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-sm text-gray-300 hidden sm:block">{user?.name}</div>
            <button
              onClick={logout}
              className="btn btn-secondary flex items-center gap-2 text-sm"
              aria-label="Logout"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
