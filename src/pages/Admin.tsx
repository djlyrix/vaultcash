import React, { useState, useEffect } from 'react';
import { 
  Users, 
  BarChart3, 
  Activity, 
  ShieldAlert,
  Search,
  MoreVertical,
  ArrowUpRight,
  ArrowDownLeft
} from 'lucide-react';
import { cn } from '../lib/utils';

export const AdminPage: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [comment, setComment] = useState('');

  const fetchData = async () => {
    const [statsRes, usersRes, withdrawalsRes] = await Promise.all([
      fetch('/api/admin/stats'),
      fetch('/api/admin/users'),
      fetch('/api/admin/withdrawals')
    ]);
    const statsData = await statsRes.json();
    const usersData = await usersRes.json();
    const withdrawalsData = await withdrawalsRes.json();
    setStats(statsData);
    setUsers(usersData);
    setWithdrawals(withdrawalsData);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleWithdrawalAction = async (id: number, action: 'approve' | 'reject') => {
    await fetch(`/api/admin/withdrawals/${id}/${action}`, { 
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ comment })
    });
    setProcessingId(null);
    setComment('');
    fetchData();
  };

  const handleRoleChange = async (userId: number, newRole: string) => {
    await fetch(`/api/admin/users/${userId}/role`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: newRole })
    });
    fetchData();
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-10">
      <div>
        <h2 className="text-3xl font-bold">Admin Control Center</h2>
        <p className="text-zinc-500 mt-1">Monitor platform metrics and manage user accounts.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'Total Users', value: stats?.totalUsers, icon: Users, color: 'blue' },
          { label: 'Total Volume', value: `$${stats?.totalVolume?.toLocaleString()}`, icon: BarChart3, color: 'emerald' },
          { label: 'Active Investments', value: stats?.activeInvestments, icon: Activity, color: 'purple' },
        ].map((stat, i) => (
          <div key={i} className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8">
            <div className={cn(
              "w-12 h-12 rounded-2xl flex items-center justify-center mb-6",
              stat.color === 'blue' ? "bg-blue-500/10 text-blue-500" :
              stat.color === 'emerald' ? "bg-emerald-500/10 text-emerald-500" :
              "bg-purple-500/10 text-purple-500"
            )}>
              <stat.icon size={24} />
            </div>
            <p className="text-zinc-500 text-sm font-medium uppercase tracking-wider">{stat.label}</p>
            <h3 className="text-3xl font-bold mt-2">{stat.value}</h3>
          </div>
        ))}
      </div>

      {/* User Management */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden">
        <div className="p-8 border-b border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h4 className="text-xl font-bold">User Management</h4>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
            <input 
              type="text"
              placeholder="Search users..."
              className="bg-zinc-950 border border-zinc-800 rounded-xl py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all text-sm w-full sm:w-64"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-zinc-950/50 text-zinc-500 text-xs uppercase tracking-wider">
                <th className="px-8 py-4 font-medium">User</th>
                <th className="px-8 py-4 font-medium">Role</th>
                <th className="px-8 py-4 font-medium">Joined</th>
                <th className="px-8 py-4 font-medium">Status</th>
                <th className="px-8 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-zinc-800/30 transition-colors">
                  <td className="px-8 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-zinc-800 rounded-full flex items-center justify-center text-xs font-bold">
                        {user.email[0].toUpperCase()}
                      </div>
                      <span className="text-sm font-medium">{user.email}</span>
                    </div>
                  </td>
                  <td className="px-8 py-4">
                    <select 
                      value={user.role}
                      onChange={(e) => handleRoleChange(user.id, e.target.value)}
                      className={cn(
                        "text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-md bg-zinc-950 border border-zinc-800 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 cursor-pointer",
                        user.role === 'admin' ? "text-purple-500" : "text-blue-500"
                      )}
                    >
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="px-8 py-4 text-sm text-zinc-400">
                    {new Date(user.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-8 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                      <span className="text-sm">Active</span>
                    </div>
                  </td>
                  <td className="px-8 py-4 text-right">
                    <button className="p-2 text-zinc-500 hover:text-white transition-colors">
                      <MoreVertical size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Withdrawal Requests */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden">
        <div className="p-8 border-b border-zinc-800">
          <h4 className="text-xl font-bold">Withdrawal Requests</h4>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-zinc-950/50 text-zinc-500 text-xs uppercase tracking-wider">
                <th className="px-8 py-4 font-medium">User</th>
                <th className="px-8 py-4 font-medium">Amount</th>
                <th className="px-8 py-4 font-medium">Destination</th>
                <th className="px-8 py-4 font-medium">Date</th>
                <th className="px-8 py-4 font-medium">Status</th>
                <th className="px-8 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {withdrawals.map((tx) => (
                <tr key={tx.id} className="hover:bg-zinc-800/30 transition-colors">
                  <td className="px-8 py-4">
                    <span className="text-sm font-medium">{tx.email}</span>
                  </td>
                  <td className="px-8 py-4">
                    <span className="text-sm font-bold text-zinc-100">${tx.amount.toLocaleString()}</span>
                  </td>
                  <td className="px-8 py-4">
                    <code className="text-[10px] font-mono bg-zinc-950 px-2 py-1 rounded border border-zinc-800 text-zinc-400">
                      {tx.destination_address || 'N/A'}
                    </code>
                  </td>
                  <td className="px-8 py-4 text-sm text-zinc-400">
                    {new Date(tx.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-8 py-4">
                    <span className={cn(
                      "text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-md",
                      tx.status === 'completed' ? "bg-emerald-500/10 text-emerald-500" : 
                      tx.status === 'pending' ? "bg-orange-500/10 text-orange-500" :
                      "bg-red-500/10 text-red-500"
                    )}>
                      {tx.status}
                    </span>
                  </td>
                  <td className="px-8 py-4 text-right">
                    {tx.status === 'pending' && (
                      <div className="flex flex-col items-end gap-2">
                        {processingId === tx.id ? (
                          <div className="flex flex-col gap-2 w-64">
                            <textarea
                              value={comment}
                              onChange={(e) => setComment(e.target.value)}
                              placeholder="Reason/Comment (optional)"
                              className="bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500 w-full"
                              rows={2}
                            />
                            <div className="flex justify-end gap-2">
                              <button 
                                onClick={() => { setProcessingId(null); setComment(''); }}
                                className="px-3 py-1 text-zinc-500 hover:text-white text-xs font-bold transition-all"
                              >
                                Cancel
                              </button>
                              <button 
                                onClick={() => handleWithdrawalAction(tx.id, 'approve')}
                                className="px-3 py-1 bg-emerald-500 text-black rounded-lg text-xs font-bold transition-all"
                              >
                                Confirm Approve
                              </button>
                              <button 
                                onClick={() => handleWithdrawalAction(tx.id, 'reject')}
                                className="px-3 py-1 bg-red-500 text-white rounded-lg text-xs font-bold transition-all"
                              >
                                Confirm Reject
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center justify-end gap-2">
                            <button 
                              onClick={() => setProcessingId(tx.id)}
                              className="px-3 py-1 bg-zinc-800 text-zinc-300 hover:bg-zinc-700 rounded-lg text-xs font-bold transition-all"
                            >
                              Process
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                    {tx.admin_comment && (
                      <p className="text-[10px] text-zinc-500 mt-1 italic">"{tx.admin_comment}"</p>
                    )}
                  </td>
                </tr>
              ))}
              {withdrawals.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-8 py-10 text-center text-zinc-500 text-sm">
                    No withdrawal requests found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
