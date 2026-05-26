import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Sun, Moon, Menu, User, LogOut, Shield, Award } from 'lucide-react';

const Navbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isPremium = user && user.subscriptionPlan === 'PREMIUM';
  const isAdmin = user && user.roles && user.roles.includes('ROLE_ADMIN');

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/85 backdrop-blur-md dark:border-dark-900 dark:bg-dark-950/85">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4">
          {user && (
            <button
              onClick={onMenuClick}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-600 focus:outline-none dark:text-slate-400 dark:hover:bg-dark-900 lg:hidden"
            >
              <Menu className="h-6 w-6" />
            </button>
          )}
          <Link to={user ? "/dashboard" : "/"} className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-brand-600 to-brand-500 text-white font-extrabold text-xl shadow-md">
              M
            </div>
            <span className="font-outfit text-xl font-bold tracking-tight text-slate-800 dark:text-white">
              MockMate<span className="text-brand-600 dark:text-brand-400">AI</span>
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-4">
          {/* Upgrade / Premium Badge */}
          {user && (
            <>
              {isPremium ? (
                <div className="hidden items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 ring-1 ring-inset ring-amber-600/20 dark:bg-amber-950/30 dark:text-amber-400 dark:ring-amber-500/20 sm:flex">
                  <Award className="h-4.5 w-4.5" />
                  Premium Member
                </div>
              ) : (
                <Link
                  to="/pricing"
                  className="hidden rounded-full bg-gradient-to-r from-brand-600 to-brand-500 px-4 py-1.5 text-xs font-semibold text-white shadow-sm hover:from-brand-700 hover:to-brand-600 sm:block"
                >
                  Upgrade to Premium
                </Link>
              )}
            </>
          )}

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="rounded-full p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-dark-900"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          {/* User Profile Dropdown */}
          {user ? (
            <div className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 rounded-full p-1.5 hover:bg-slate-100 focus:outline-none dark:hover:bg-dark-900"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-brand-700 dark:bg-brand-950/50 dark:text-brand-400">
                  <User className="h-5 w-5" />
                </div>
                <span className="hidden text-sm font-medium text-slate-700 dark:text-slate-300 md:block">
                  {user.name}
                </span>
              </button>

              {dropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setDropdownOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-48 origin-top-right rounded-xl border border-slate-200 bg-white p-1 shadow-lg ring-1 ring-black/5 focus:outline-none dark:border-dark-900 dark:bg-dark-950 z-40">
                    <div className="px-3 py-2 text-xs font-semibold text-slate-400">
                      Signed in as {user.email}
                    </div>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setDropdownOpen(false)}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-dark-900"
                      >
                        <Shield className="h-4 w-4 text-brand-500" />
                        Admin Dashboard
                      </Link>
                    )}
                    <button
                      onClick={() => {
                        setDropdownOpen(false);
                        handleLogout();
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/20"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="text-sm font-semibold text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              >
                Sign In
              </Link>
              <Link
                to="/signup"
                className="rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
