import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import Spinner from '../components/Spinner';
import StatCard from '../components/StatCard';
import {
  Users,
  CreditCard,
  TrendingUp,
  AlertCircle,
  Shield,
  Ban,
  Unlock,
  LineChart as LineIcon,
  PieChart as PieIcon,
  Search
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  LineChart,
  Line,
  CartesianGrid
} from 'recharts';

const Admin = () => {
  const [activeSubTab, setActiveSubTab] = useState('users');
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Action triggers
  const [actionLoading, setActionLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchAdminData = async () => {
    try {
      setError('');
      const [anRes, userRes, payRes] = await Promise.all([
        api.get('/admin/analytics'),
        api.get('/admin/users'),
        api.get('/admin/payments')
      ]);

      if (anRes.data.success) setAnalytics(anRes.data.data);
      if (userRes.data.success) setUsers(userRes.data.data);
      if (payRes.data.success) setPayments(payRes.data.data);
    } catch (err) {
      setError('Failed to fetch admin controls. Verify admin privileges.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleToggleBlock = async (userId, currentBlockedState) => {
    setError('');
    setActionLoading(true);
    try {
      const res = await api.post(`/admin/users/${userId}/block?block=${!currentBlockedState}`);
      if (res.data.success) {
        // Update local users list
        setUsers(users.map(u => u.id === userId ? { ...u, blocked: !currentBlockedState } : u));
        // Refresh analytics
        const anRes = await api.get('/admin/analytics');
        if (anRes.data.success) setAnalytics(anRes.data.data);
      }
    } catch (err) {
      setError('Failed to execute user block/unblock action.');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  // Format Category counts for bar charts
  const categoryChartData = analytics?.categoryCounts
    ? Object.keys(analytics.categoryCounts).map(key => ({
        name: key,
        interviews: analytics.categoryCounts[key]
      }))
    : [];

  // Format traffic trend for line chart
  const trafficChartData = analytics?.trafficTrend
    ? Object.keys(analytics.trafficTrend)
        .map(key => ({
          date: key,
          count: analytics.trafficTrend[key]
        }))
        .sort((a, b) => new Date(a.date) - new Date(b.date))
    : [];

  // Filter users list based on search bar
  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h1 className="font-outfit text-3xl font-bold text-slate-900 dark:text-white">Admin Management Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Admin portal. Manage user access states, track transaction receipts, and view global diagnostic statistics.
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

      {/* Analytics Stats Widgets */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Total Registered Users"
          value={analytics?.totalUsers || 0}
          icon={Users}
          description="Total users profile volume"
          trend="+8%"
          trendType="up"
        />
        <StatCard
          title="Premium Subscriptions"
          value={analytics?.premiumUsers || 0}
          icon={Shield}
          description="Active upgraded memberships"
          trend="+15%"
          trendType="up"
        />
        <StatCard
          title="Total Platform Revenue"
          value={`₹${analytics?.totalRevenue || 0}`}
          icon={CreditCard}
          description="Cumulative Razorpay orders"
          trend="Successful payments"
          trendType="neutral"
        />
      </div>

      {/* Analytics Charts Panels */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Category breakdown (Bar) */}
        <div className="glass rounded-3xl p-6 border border-slate-200 dark:border-dark-900 shadow-sm">
          <h3 className="font-outfit text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
            <PieIcon className="h-5 w-5 text-brand-500" />
            Popular Interview Categories
          </h3>
          <div className="h-64">
            {categoryChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryChartData}>
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(11, 15, 25, 0.85)',
                      borderColor: 'rgba(255,255,255,0.1)',
                      borderRadius: '12px',
                      color: '#fff'
                    }}
                  />
                  <Bar dataKey="interviews" fill="#7c3aed" radius={[4, 4, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                No categorical traffic stats.
              </div>
            )}
          </div>
        </div>

        {/* Traffic history timeline (Line) */}
        <div className="glass rounded-3xl p-6 border border-slate-200 dark:border-dark-900 shadow-sm">
          <h3 className="font-outfit text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
            <LineIcon className="h-5 w-5 text-brand-500" />
            Interview Completions Traffic Trend
          </h3>
          <div className="h-64">
            {trafficChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trafficChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:hidden" />
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(11, 15, 25, 0.85)',
                      borderColor: 'rgba(255,255,255,0.1)',
                      borderRadius: '12px',
                      color: '#fff'
                    }}
                  />
                  <Line type="monotone" dataKey="count" stroke="#7c3aed" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                No timeline completion trends.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Lists and Tables Tabs */}
      <div className="glass rounded-3xl border border-slate-200 dark:border-dark-900 overflow-hidden shadow-sm">
        
        {/* Tab Header and User search bar */}
        <div className="px-6 py-5 border-b border-slate-200 dark:border-dark-900 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveSubTab('users')}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold border transition-all ${
                activeSubTab === 'users'
                  ? 'bg-brand-600 border-brand-600 text-white shadow-sm'
                  : 'border-slate-200 dark:border-dark-900 text-slate-500 hover:text-slate-800 dark:text-slate-400'
              }`}
            >
              Registered Users ({users.length})
            </button>
            <button
              onClick={() => setActiveSubTab('payments')}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold border transition-all ${
                activeSubTab === 'payments'
                  ? 'bg-brand-600 border-brand-600 text-white shadow-sm'
                  : 'border-slate-200 dark:border-dark-900 text-slate-500 hover:text-slate-800 dark:text-slate-400'
              }`}
            >
              Transaction Log ({payments.length})
            </button>
          </div>

          {activeSubTab === 'users' && (
            <div className="relative w-full sm:max-w-xs">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                <Search className="h-4 w-4" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search user name or email..."
                className="block w-full rounded-full border border-slate-300 bg-white py-1.5 pl-9 pr-3 text-xs focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 dark:border-dark-800 dark:bg-dark-950 dark:text-white"
              />
            </div>
          )}
        </div>

        {/* Users standings table */}
        {activeSubTab === 'users' && (
          <div className="overflow-x-auto">
            {filteredUsers.length > 0 ? (
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 dark:bg-dark-900/40 dark:text-slate-400 border-b border-slate-100 dark:border-dark-900">
                    <th className="p-4 font-semibold w-16">ID</th>
                    <th className="p-4 font-semibold">Name</th>
                    <th className="p-4 font-semibold">Email</th>
                    <th className="p-4 font-semibold text-center">Streak</th>
                    <th className="p-4 font-semibold text-center">Status</th>
                    <th className="p-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-dark-900">
                  {filteredUsers.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-dark-900/20 transition-colors">
                      <td className="p-4 text-slate-500 font-semibold">{item.id}</td>
                      <td className="p-4 font-semibold text-slate-800 dark:text-slate-200">
                        {item.name}
                        {item.roles && item.roles.some(r => r.name === 'ROLE_ADMIN') && (
                          <span className="ml-1.5 inline-flex rounded-full bg-amber-50 px-2 py-0.5 text-[9px] font-bold text-amber-700 ring-1 ring-inset ring-amber-600/10 dark:bg-amber-950/20 dark:text-amber-400">
                            ADMIN
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-slate-500 dark:text-slate-400">{item.email}</td>
                      <td className="p-4 text-center font-bold">{item.streak || 0}</td>
                      <td className="p-4 text-center">
                        {item.blocked ? (
                          <span className="inline-flex rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700 dark:bg-rose-950/20 dark:text-rose-400">
                            Blocked
                          </span>
                        ) : (
                          <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400">
                            Active
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-right">
                        {item.roles && item.roles.some(r => r.name === 'ROLE_ADMIN') ? (
                          <span className="text-xs text-slate-400 italic">Protected</span>
                        ) : (
                          <button
                            onClick={() => handleToggleBlock(item.id, item.blocked)}
                            disabled={actionLoading}
                            className={`inline-flex items-center gap-1 text-xs font-bold py-1.5 px-3 rounded-full border transition-all ${
                              item.blocked
                                ? 'border-emerald-200 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 dark:border-emerald-900/50 dark:bg-emerald-950/20 dark:text-emerald-400'
                                : 'border-rose-200 text-rose-700 bg-rose-50 hover:bg-rose-100 dark:border-rose-900/50 dark:bg-rose-950/20 dark:text-rose-400'
                            }`}
                          >
                            {item.blocked ? (
                              <>
                                <Unlock className="h-3 w-3" />
                                Unblock
                              </>
                            ) : (
                              <>
                                <Ban className="h-3 w-3" />
                                Block
                              </>
                            )}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="p-8 text-center text-slate-500">No users found.</div>
            )}
          </div>
        )}

        {/* Transactions log list */}
        {activeSubTab === 'payments' && (
          <div className="overflow-x-auto">
            {payments.length > 0 ? (
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 dark:bg-dark-900/40 dark:text-slate-400 border-b border-slate-100 dark:border-dark-900">
                    <th className="p-4 font-semibold">Order ID</th>
                    <th className="p-4 font-semibold">Payment ID</th>
                    <th className="p-4 font-semibold">User</th>
                    <th className="p-4 font-semibold text-center">Amount</th>
                    <th className="p-4 font-semibold text-center">Status</th>
                    <th className="p-4 font-semibold text-right">Date Traced</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-dark-900">
                  {payments.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-dark-900/20 transition-colors">
                      <td className="p-4 text-xs font-semibold text-slate-500">{p.razorpayOrderId}</td>
                      <td className="p-4 text-xs font-semibold text-slate-500">
                        {p.razorpayPaymentId || <span className="italic text-slate-400">unresolved</span>}
                      </td>
                      <td className="p-4 font-semibold text-slate-800 dark:text-slate-200">
                        {p.user ? p.user.name : <span className="italic text-slate-400">orphan</span>}
                      </td>
                      <td className="p-4 text-center font-bold">₹{p.amount}</td>
                      <td className="p-4 text-center">
                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          p.status === 'SUCCESS'
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400'
                            : p.status === 'FAILED'
                            ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400'
                            : 'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400'
                        }`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="p-4 text-right text-slate-500 dark:text-slate-400 text-xs">
                        {new Date(p.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="p-8 text-center text-slate-500">No payment records found.</div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};

export default Admin;
