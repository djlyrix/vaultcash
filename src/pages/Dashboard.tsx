import React, { useState, useEffect } from 'react';
import { 
  Wallet, 
  TrendingUp, 
  ArrowUpRight, 
  ArrowDownLeft,
  Clock,
  ChevronRight,
  PieChart as PieChartIcon
} from 'lucide-react';
import { cn } from '../lib/utils';

const portfolioData: any[] = [];

export const DashboardPage: React.FC = () => {
  const [wallet, setWallet] = useState<any>(null);
  const [investments, setInvestments] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/wallet').then(res => res.json()).then(setWallet);
    fetch('/api/investments').then(res => res.json()).then(setInvestments);
    fetch('/api/transactions').then(res => res.json()).then(data => setTransactions(data.slice(0, 5)));
  }, []);

  const totalInvested = investments.reduce((acc, inv) => acc + inv.amount, 0);
  const portfolioValue = (wallet?.balance_usd || 0) + totalInvested;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold">Welcome back</h2>
          <p className="text-zinc-500 mt-1 text-sm sm:text-base">Here's what's happening with your investments today.</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex-1 sm:flex-none px-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-xs sm:text-sm font-medium hover:bg-zinc-800 transition-all">
            Report
          </button>
          <button className="flex-1 sm:flex-none px-4 py-2.5 bg-blue-600 text-white rounded-xl text-xs sm:text-sm font-bold hover:bg-blue-700 transition-all">
            Invest Now
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/5 rounded-full -mr-16 -mt-16 blur-3xl group-hover:bg-blue-600/10 transition-all" />
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-blue-600/10 text-blue-500 rounded-xl flex items-center justify-center">
              <TrendingUp size={20} />
            </div>
            <span className="text-[10px] font-bold text-blue-500 bg-blue-600/10 px-2 py-1 rounded-full">LIVE</span>
          </div>
          <p className="text-zinc-500 text-xs font-medium uppercase tracking-wider">Total Portfolio Value</p>
          <h3 className="text-3xl font-bold mt-1 text-white">${portfolioValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-zinc-800 text-zinc-400 rounded-xl flex items-center justify-center">
              <Wallet size={20} />
            </div>
          </div>
          <p className="text-zinc-500 text-xs font-medium uppercase tracking-wider">Wallet Balance</p>
          <h3 className="text-2xl font-bold mt-1">${wallet?.balance_usd?.toLocaleString()}</h3>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-blue-500/10 text-blue-500 rounded-xl flex items-center justify-center">
              <TrendingUp size={20} />
            </div>
          </div>
          <p className="text-zinc-500 text-xs font-medium uppercase tracking-wider">Total Invested</p>
          <h3 className="text-2xl font-bold mt-1">${totalInvested.toLocaleString()}</h3>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-purple-500/10 text-purple-500 rounded-xl flex items-center justify-center">
              <Clock size={20} />
            </div>
          </div>
          <p className="text-zinc-500 text-xs font-medium uppercase tracking-wider">Active Plans</p>
          <h3 className="text-2xl font-bold mt-1">{investments.filter(i => i.status === 'active').length}</h3>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8">
        {/* Recent Transactions */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 sm:p-8">
          <div className="flex items-center justify-between mb-6">
            <h4 className="text-lg sm:text-xl font-bold">Recent Activity</h4>
            <button className="text-blue-500 text-xs font-bold hover:underline">View All</button>
          </div>
          <div className="space-y-6">
            {transactions.length > 0 ? transactions.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 sm:gap-4 overflow-hidden">
                  <div className={cn(
                    "w-9 h-9 sm:w-10 sm:h-10 rounded-full flex-shrink-0 flex items-center justify-center",
                    tx.type === 'deposit' ? "bg-blue-600/10 text-blue-500" : "bg-zinc-800 text-zinc-400"
                  )}>
                    {tx.type === 'deposit' ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}
                  </div>
                  <div className="overflow-hidden">
                    <p className="text-xs sm:text-sm font-bold capitalize truncate">{tx.type}</p>
                    <p className="text-[10px] sm:text-xs text-zinc-500">{new Date(tx.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
                <p className={cn(
                  "text-xs sm:text-sm font-bold flex-shrink-0",
                  tx.type === 'deposit' ? "text-blue-500" : "text-zinc-300"
                )}>
                  {tx.type === 'deposit' ? '+' : '-'}${tx.amount.toLocaleString()}
                </p>
              </div>
            )) : (
              <div className="text-center py-10">
                <p className="text-zinc-500 text-sm">No recent activity</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
