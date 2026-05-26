import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import StatCard from '../components/StatCard';
import Spinner from '../components/Spinner';
import {
  Tv,
  Award,
  Flame,
  Calendar,
  Sparkles,
  ArrowRight,
  TrendingUp,
  FileText
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const res = await api.get('/users/me/dashboard');
        if (res.data.success) {
          setStats(res.data.data);
        }
      } catch (err) {
        setError('Failed to load dashboard metrics.');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardStats();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  const isPremium = user && user.subscriptionPlan === 'PREMIUM';

  // Format Recharts data
  const pieData = stats?.categoryDistribution
    ? Object.keys(stats.categoryDistribution).map((key) => ({
        name: key,
        value: stats.categoryDistribution[key],
      }))
    : [];

  const barData = stats?.recentInterviews
    ? [...stats.recentInterviews]
        .reverse()
        .map((i) => ({
          date: new Date(i.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
          score: i.overallScore,
        }))
    : [];

  const COLORS = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ec4899'];

  return (
    <div className="space-y-8">
      {/* Welcome Block */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-outfit text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Welcome back, {user?.name}!
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Here's a summary of your interview preparation activity.
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/interview/setup"
            className="flex items-center gap-2 rounded-full bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 transition-all"
          >
            <Tv className="h-4.5 w-4.5" />
            Start Mock Interview
          </Link>
        </div>
      </div>

      {/* Premium Callout */}
      {!isPremium && (
        <div className="rounded-3xl bg-gradient-to-r from-brand-600 to-indigo-600 p-6 text-white shadow-md relative overflow-hidden">
          <div className="absolute right-0 top-0 translate-x-12 -translate-y-6 opacity-10">
            <Sparkles className="h-64 w-64" />
          </div>
          <div className="max-w-xl">
            <h3 className="text-xl font-bold font-outfit">Upgrade to MockMate AI Premium</h3>
            <p className="mt-2 text-sm text-white/90 leading-relaxed">
              Unlock unlimited AI mock interviews daily, deep performance diagnostics, comprehensive PDF score report downloads, and a full ATS Resume Analyzer!
            </p>
            <Link
              to="/pricing"
              className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-bold text-brand-700 shadow-sm hover:bg-slate-50"
            >
              Get Premium Membership
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}

      {/* Stat Cards Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Total Mock Interviews"
          value={stats?.totalInterviews || 0}
          icon={Tv}
          description="Sessions taken so far"
          trend="+12%"
          trendType="up"
        />
        <StatCard
          title="Average Mock Score"
          value={stats?.averageScore ? `${stats.averageScore}%` : '0%'}
          icon={Award}
          description="Overall evaluation average"
          trend={stats?.averageScore > 75 ? "Excellent" : "Needs Practice"}
          trendType={stats?.averageScore > 75 ? "up" : "neutral"}
        />
        <StatCard
          title="Daily Active Streak"
          value={`${stats?.streakDays || 0} Days`}
          icon={Flame}
          description="Maintain daily practice"
          trend="Streak on"
          trendType="up"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Category Breakdown (Pie) */}
        <div className="glass rounded-3xl p-6 border border-slate-200 dark:border-dark-900 shadow-sm lg:col-span-1">
          <h3 className="font-outfit text-lg font-bold text-slate-800 dark:text-white mb-4">Categories Breakdown</h3>
          <div className="h-64">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(11, 15, 25, 0.85)',
                      borderColor: 'rgba(255,255,255,0.1)',
                      borderRadius: '12px',
                      color: '#fff'
                    }}
                  />
                  <Legend iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-400 dark:text-slate-500">
                No interview sessions recorded.
              </div>
            )}
          </div>
        </div>

        {/* Score History (Bar) */}
        <div className="glass rounded-3xl p-6 border border-slate-200 dark:border-dark-900 shadow-sm lg:col-span-2">
          <h3 className="font-outfit text-lg font-bold text-slate-800 dark:text-white mb-4">Recent Scores Progression</h3>
          <div className="h-64">
            {barData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData}>
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(11, 15, 25, 0.85)',
                      borderColor: 'rgba(255,255,255,0.1)',
                      borderRadius: '12px',
                      color: '#fff'
                    }}
                  />
                  <Bar dataKey="score" fill="#8b5cf6" radius={[4, 4, 0, 0]} barSize={36} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-400 dark:text-slate-500">
                Start mock interviews to visualize score history.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Interviews History Table */}
      <div className="glass rounded-3xl border border-slate-200 dark:border-dark-900 overflow-hidden shadow-sm">
        <div className="px-6 py-5 border-b border-slate-200 dark:border-dark-900 flex justify-between items-center">
          <h3 className="font-outfit text-lg font-bold text-slate-800 dark:text-white">Recent Mock Interviews</h3>
          <Link to="/history" className="text-sm font-semibold text-brand-600 hover:text-brand-500 dark:text-brand-400">
            View all history
          </Link>
        </div>
        <div className="overflow-x-auto">
          {stats?.recentInterviews && stats.recentInterviews.length > 0 ? (
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-500 dark:bg-dark-900/40 dark:text-slate-400 border-b border-slate-100 dark:border-dark-900">
                  <th className="p-4 font-semibold">Category</th>
                  <th className="p-4 font-semibold">Difficulty</th>
                  <th className="p-4 font-semibold">Date Completed</th>
                  <th className="p-4 font-semibold text-center">Score</th>
                  <th className="p-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-dark-900">
                {stats.recentInterviews.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-dark-900/20 transition-colors">
                    <td className="p-4 font-semibold text-slate-800 dark:text-slate-200">{item.category}</td>
                    <td className="p-4">
                      <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        item.difficulty === 'EASY'
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400'
                          : item.difficulty === 'MEDIUM'
                          ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400'
                          : 'bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400'
                      }`}>
                        {item.difficulty}
                      </span>
                    </td>
                    <td className="p-4 text-slate-500 dark:text-slate-400">
                      {new Date(item.date).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                    </td>
                    <td className="p-4 text-center font-bold text-slate-800 dark:text-slate-200">
                      {item.overallScore ? `${item.overallScore}/100` : 'Grading...'}
                    </td>
                    <td className="p-4 text-right">
                      <Link
                        to={`/interview/feedback/${item.id}`}
                        className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-500 dark:text-brand-400"
                      >
                        Detailed Report
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="p-8 text-center text-slate-500 dark:text-slate-400">
              <Tv className="h-10 w-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
              <p className="text-sm font-medium">No mock interviews completed yet.</p>
              <p className="text-xs mt-1">Start your first interview session above!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
