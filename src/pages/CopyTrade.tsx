import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  TrendingUp, 
  Users, 
  Zap, 
  CheckCircle2, 
  AlertCircle,
  ArrowRight,
  Star,
  Shield,
  Activity
} from 'lucide-react';
import { cn } from '../lib/utils';

const MASTER_TRADERS: any[] = [];

export const CopyTradePage: React.FC = () => {
  const [activeTrades, setActiveTrades] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [balance, setBalance] = useState(0);
  const [amount, setAmount] = useState('');
  const [selectedTrader, setSelectedTrader] = useState<any | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const fetchData = async () => {
    const [walletRes, tradesRes] = await Promise.all([
      fetch('/api/wallet'),
      fetch('/api/copy-trades')
    ]);
    const walletData = await walletRes.json();
    const tradesData = await tradesRes.json();
    setBalance(walletData.balance_usd);
    setActiveTrades(tradesData);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCopy = async () => {
    if (!selectedTrader || !amount) return;
    setLoading(true);
    setMessage(null);

    const res = await fetch('/api/copy-trades', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ traderName: selectedTrader.name, amount: parseFloat(amount) }),
    });

    if (res.ok) {
      setMessage({ type: 'success', text: `Now copying ${selectedTrader.name}!` });
      setAmount('');
      setSelectedTrader(null);
      fetchData();
    } else {
      const data = await res.json();
      setMessage({ type: 'error', text: data.error || 'Copy trade failed' });
    }
    setLoading(false);
  };

  return (
    <div className="space-y-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold">Copy Trading</h2>
          <p className="text-zinc-500 mt-1 text-sm sm:text-base">Mirror the trades of elite investors automatically.</p>
        </div>
        <div className="px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-xl">
          <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">Available Balance</p>
          <p className="text-lg font-bold text-blue-500">${balance.toLocaleString()}</p>
        </div>
      </div>

      {message && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={cn(
            "p-4 rounded-2xl flex items-center gap-3",
            message.type === 'success' ? "bg-blue-600/10 text-blue-500 border border-blue-600/20" : "bg-red-500/10 text-red-500 border border-red-500/20"
          )}
        >
          {message.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
          <p className="text-sm font-medium">{message.text}</p>
        </motion.div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {MASTER_TRADERS.map((trader) => (
          <motion.div
            key={trader.id}
            whileHover={{ y: -5 }}
            onClick={() => setSelectedTrader(trader)}
            className={cn(
              "cursor-pointer p-8 rounded-3xl border transition-all duration-300 relative overflow-hidden group",
              selectedTrader?.id === trader.id 
                ? "bg-zinc-900 border-blue-600/50 ring-1 ring-blue-600/50" 
                : "bg-zinc-900/40 border-zinc-800 hover:border-zinc-700"
            )}
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-600/10 text-blue-500 rounded-2xl flex items-center justify-center">
                  <Users size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-bold">{trader.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Risk:</span>
                    <span className={cn(
                      "text-[10px] font-bold uppercase",
                      trader.risk === 'High' ? "text-red-500" : trader.risk === 'Medium' ? "text-orange-500" : "text-emerald-500"
                    )}>{trader.risk}</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-black text-blue-500">{trader.monthlyRoi}</p>
                <p className="text-[10px] text-zinc-500 uppercase font-bold">Monthly ROI</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-6 border-t border-zinc-800/50">
              <div>
                <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">Win Rate</p>
                <p className="text-lg font-bold text-white">{trader.winRate}</p>
              </div>
              <div>
                <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">Followers</p>
                <p className="text-lg font-bold text-white">{trader.followers.toLocaleString()}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {selectedTrader && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 max-w-2xl mx-auto"
        >
          <div className="flex items-center gap-4 mb-8">
            <div className="w-10 h-10 bg-blue-600/10 text-blue-500 rounded-full flex items-center justify-center">
              <Zap size={20} />
            </div>
            <div>
              <h4 className="font-bold text-lg">Copy {selectedTrader.name}</h4>
              <p className="text-sm text-zinc-500">Mirror all future trades automatically.</p>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-2 block">Allocation Amount (USD)</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500">$</span>
                <input 
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter amount"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-4 pl-8 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-lg"
                />
              </div>
              <p className="text-[10px] text-zinc-500 mt-2 italic">Minimum allocation: $50.00</p>
            </div>

            <button 
              onClick={handleCopy}
              disabled={loading || !amount || parseFloat(amount) < 50}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 text-lg"
            >
              {loading ? 'Processing...' : 'Start Copying'}
              <ArrowRight size={20} />
            </button>
          </div>
        </motion.div>
      )}

      <div className="pt-12 border-t border-zinc-800/50">
        <h3 className="text-2xl font-bold mb-8 flex items-center gap-3">
          <Activity className="text-blue-500" />
          Active Copy Trades
        </h3>
        
        {activeTrades.length > 0 ? (
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-zinc-950/30 text-zinc-500 text-[10px] uppercase tracking-widest">
                  <th className="px-8 py-4 font-bold">Trader</th>
                  <th className="px-8 py-4 font-bold">Allocated</th>
                  <th className="px-8 py-4 font-bold">Status</th>
                  <th className="px-8 py-4 font-bold text-right">Started</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/50">
                {activeTrades.map((trade) => (
                  <tr key={trade.id} className="hover:bg-zinc-800/20 transition-colors">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-500/10 text-blue-500 rounded-lg flex items-center justify-center">
                          <Users size={16} />
                        </div>
                        <span className="text-sm font-bold">{trade.trader_name}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <span className="text-sm font-bold text-white">${trade.amount.toLocaleString()}</span>
                    </td>
                    <td className="px-8 py-5">
                      <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-md bg-blue-500/10 text-blue-500">
                        {trade.status}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-right text-xs text-zinc-500">
                      {new Date(trade.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-20 bg-zinc-900/20 border border-dashed border-zinc-800 rounded-3xl flex flex-col items-center justify-center text-center px-6">
            <div className="w-16 h-16 bg-zinc-900 rounded-full flex items-center justify-center mb-4 text-zinc-700">
              <Users size={32} />
            </div>
            <h4 className="text-zinc-400 font-bold">No active copy trades</h4>
            <p className="text-zinc-600 text-sm mt-1 max-w-xs">Select a master trader above to start mirroring their portfolio.</p>
          </div>
        )}
      </div>
    </div>
  );
};
