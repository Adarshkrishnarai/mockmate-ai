import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Tv,
  History,
  FileSpreadsheet,
  Trophy,
  ShieldAlert,
  Flame,
  X
} from 'lucide-react';

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const isAdmin = user && user.roles && user.roles.includes('ROLE_ADMIN');

  const links = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'AI Mock Interview', path: '/interview/setup', icon: Tv },
    { name: 'Interview History', path: '/history', icon: History },
    { name: 'ATS Resume Analyzer', path: '/resume-analyzer', icon: FileSpreadsheet },
    { name: 'Leaderboard', path: '/leaderboard', icon: Trophy },
  ];

  if (isAdmin) {
    links.push({ name: 'Admin Panel', path: '/admin', icon: ShieldAlert });
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white px-4 py-6 dark:bg-dark-950 lg:py-8">
      <div>
        <div className="flex items-center justify-between lg:hidden mb-6">
          <span className="font-outfit text-lg font-bold text-slate-800 dark:text-white">Navigation</span>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-700 dark:text-slate-400">
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Streak Highlight */}
        {user && (
          <div className="mb-6 rounded-2xl bg-gradient-to-r from-orange-500/10 to-amber-500/10 p-4 border border-orange-500/20 dark:from-orange-500/5 dark:to-amber-500/5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-orange-500 to-amber-500 text-white shadow-sm">
                <Flame className="h-5 w-5 animate-pulse" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-orange-600 dark:text-orange-400">Streak Tracker</p>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                  {user.streak} {user.streak === 1 ? 'Day' : 'Days'} Active
                </p>
              </div>
            </div>
          </div>
        )}

        <nav className="space-y-1">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.path}
                to={link.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-brand-50 text-brand-600 dark:bg-brand-950/40 dark:text-brand-400'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-dark-900/50 dark:hover:text-white'
                  }`
                }
              >
                <Icon className="h-5 w-5" />
                {link.name}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Footer info */}
      <div className="text-center text-xs text-slate-400 dark:text-slate-500">
        <p>MockMate AI v0.1.0</p>
        <p className="mt-1">Premium Platform</p>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/30 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Mobile Drawer (Left Slide-in) */}
      <aside
        className={`fixed bottom-0 top-0 left-0 z-40 w-64 border-r border-slate-200 bg-white transition-transform duration-300 lg:static lg:translate-x-0 dark:border-dark-900 dark:bg-dark-950 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {sidebarContent}
      </aside>
    </>
  );
};

export default Sidebar;
