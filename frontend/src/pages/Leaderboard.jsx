import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import Spinner from '../components/Spinner';
import { Trophy, Flame, AlertCircle, Award, Star } from 'lucide-react';

const Leaderboard = () => {
  const { user } = useAuth();
  const [rankings, setRankings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const res = await api.get('/users/leaderboard');
        if (res.data.success) {
          setRankings(res.data.data);
        }
      } catch (err) {
        setError('Failed to fetch leaderboard rankings.');
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  // Mask email for privacy (e.g. john***@example.com)
  const maskEmail = (email) => {
    if (!email) return '';
    const parts = email.split('@');
    const name = parts[0];
    const domain = parts[1];
    if (name.length <= 2) return `${name}***@${domain}`;
    return `${name.substring(0, 2)}***${name.substring(name.length - 1)}@${domain}`;
  };

  const getRankBadge = (rank) => {
    switch (rank) {
      case 1:
        return (
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-100 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400 border border-amber-300 dark:border-amber-900/50">
            <Trophy className="h-4.5 w-4.5 fill-amber-500" />
          </div>
        );
      case 2:
        return (
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 text-slate-600 dark:bg-slate-900/40 dark:text-slate-400 border border-slate-300 dark:border-slate-800">
            <Trophy className="h-4.5 w-4.5 fill-slate-400" />
          </div>
        );
      case 3:
        return (
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-100 text-orange-600 dark:bg-orange-950/30 dark:text-orange-400 border border-orange-200 dark:border-orange-900/50">
            <Trophy className="h-4.5 w-4.5 fill-orange-500" />
          </div>
        );
      default:
        return <span className="font-outfit text-sm font-semibold text-slate-500">{rank}</span>;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Title */}
      <div>
        <h1 className="font-outfit text-3xl font-bold text-slate-900 dark:text-white">Global Streaks Leaderboard</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Rankings of developers preparing consistently on MockMate AI. Maintain your streak by practicing daily!
        </p>
      </div>

      {error && (
        <div className="rounded-2xl bg-red-50 p-4 border border-red-200 dark:bg-red-950/20 dark:border-red-900/50">
          <div className="flex gap-2">
            <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 shrink-0" />
            <span className="text-sm font-medium text-red-800 dark:text-red-400">{error}</span>
          </div>
        </div>
      )}

      {/* Top 3 podium display if at least 3 rankers exist */}
      {rankings.length >= 3 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
          
          {/* 2nd Place */}
          <div className="glass rounded-3xl p-6 border border-slate-200 dark:border-dark-900 flex flex-col items-center justify-center text-center relative order-2 md:order-1 mt-4 md:mt-8">
            <div className="absolute -top-6 rounded-full bg-slate-200 p-3 text-slate-600 dark:bg-slate-900 border border-slate-300 dark:border-slate-800">
              <Trophy className="h-6 w-6 fill-slate-400" />
            </div>
            <h4 className="mt-4 font-outfit text-lg font-bold text-slate-800 dark:text-slate-200">{rankings[1].name}</h4>
            <p className="text-xs text-slate-400 mt-0.5">{maskEmail(rankings[1].email)}</p>
            <div className="mt-3 flex items-center gap-1 bg-slate-100 dark:bg-dark-900/50 rounded-full px-3 py-1 text-slate-700 dark:text-slate-300 text-sm font-bold">
              <Flame className="h-4.5 w-4.5 text-orange-500 fill-orange-500" />
              {rankings[1].streak} Days
            </div>
            <div className="mt-4 text-xs font-semibold text-slate-400">2nd Place</div>
          </div>

          {/* 1st Place */}
          <div className="glass rounded-3xl p-8 border-2 border-amber-500 dark:border-amber-400 flex flex-col items-center justify-center text-center relative order-1 md:order-2 shadow-md">
            <div className="absolute -top-8 rounded-full bg-amber-100 p-4 text-amber-600 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800">
              <Trophy className="h-8 w-8 fill-amber-500" />
            </div>
            <h4 className="mt-4 font-outfit text-xl font-bold text-slate-900 dark:text-white flex items-center gap-1.5 justify-center">
              {rankings[0].name}
              <Star className="h-4.5 w-4.5 fill-amber-500 text-amber-500 animate-spin-slow" />
            </h4>
            <p className="text-xs text-slate-400 mt-0.5">{maskEmail(rankings[0].email)}</p>
            <div className="mt-3 flex items-center gap-1 bg-amber-50 dark:bg-amber-950/20 rounded-full px-4 py-1.5 text-amber-700 dark:text-amber-400 text-base font-bold border border-amber-200 dark:border-amber-900/50">
              <Flame className="h-5 w-5 text-orange-500 fill-orange-500 animate-bounce" />
              {rankings[0].streak} Days
            </div>
            <div className="mt-4 text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">Champion</div>
          </div>

          {/* 3rd Place */}
          <div className="glass rounded-3xl p-6 border border-slate-200 dark:border-dark-900 flex flex-col items-center justify-center text-center relative order-3 mt-4 md:mt-8">
            <div className="absolute -top-6 rounded-full bg-orange-100 p-3 text-orange-600 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-900/50">
              <Trophy className="h-6 w-6 fill-orange-500" />
            </div>
            <h4 className="mt-4 font-outfit text-lg font-bold text-slate-800 dark:text-slate-200">{rankings[2].name}</h4>
            <p className="text-xs text-slate-400 mt-0.5">{maskEmail(rankings[2].email)}</p>
            <div className="mt-3 flex items-center gap-1 bg-slate-100 dark:bg-dark-900/50 rounded-full px-3 py-1 text-slate-700 dark:text-slate-300 text-sm font-bold">
              <Flame className="h-4.5 w-4.5 text-orange-500 fill-orange-500" />
              {rankings[2].streak} Days
            </div>
            <div className="mt-4 text-xs font-semibold text-slate-400">3rd Place</div>
          </div>

        </div>
      )}

      {/* Main Leaderboard Table */}
      <div className="glass rounded-3xl border border-slate-200 dark:border-dark-900 overflow-hidden shadow-sm">
        <div className="px-6 py-5 border-b border-slate-200 dark:border-dark-900">
          <h3 className="font-outfit text-lg font-bold text-slate-800 dark:text-white">Active Users Standings</h3>
        </div>
        <div className="overflow-x-auto">
          {rankings.length > 0 ? (
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-500 dark:bg-dark-900/40 dark:text-slate-400 border-b border-slate-100 dark:border-dark-900">
                  <th className="p-4 font-semibold text-center w-16">Rank</th>
                  <th className="p-4 font-semibold">User</th>
                  <th className="p-4 font-semibold">Email</th>
                  <th className="p-4 font-semibold text-center">Active Streak</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-dark-900">
                {rankings.map((member, index) => {
                  const rank = index + 1;
                  const isCurrentUser = user && user.id === member.id;
                  return (
                    <tr
                      key={member.id}
                      className={`transition-colors ${
                        isCurrentUser
                          ? 'bg-brand-50/30 hover:bg-brand-50/40 dark:bg-brand-950/10 dark:hover:bg-brand-950/20'
                          : 'hover:bg-slate-50/50 dark:hover:bg-dark-900/20'
                      }`}
                    >
                      <td className="p-4 text-center font-bold">{getRankBadge(rank)}</td>
                      <td className="p-4 font-bold text-slate-800 dark:text-slate-200">
                        <div className="flex items-center gap-2">
                          {member.name}
                          {isCurrentUser && (
                            <span className="inline-flex rounded-full bg-brand-600 px-2 py-0.5 text-[10px] font-bold text-white shadow-sm">
                              You
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-4 text-slate-500 dark:text-slate-400">{maskEmail(member.email)}</td>
                      <td className="p-4 text-center">
                        <div className="inline-flex items-center gap-1 justify-center rounded-full px-2.5 py-1 font-bold text-orange-600 bg-orange-50 dark:bg-orange-950/20 dark:text-orange-400">
                          <Flame className="h-4.5 w-4.5 text-orange-500 fill-orange-500 shrink-0" />
                          {member.streak} {member.streak === 1 ? 'Day' : 'Days'}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className="p-8 text-center text-slate-500 dark:text-slate-400">
              <Trophy className="h-10 w-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
              <p className="text-sm font-medium">No users on the leaderboard yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;
