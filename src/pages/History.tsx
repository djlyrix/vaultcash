import React, { useState, useEffect } from 'react';
import { 
  ArrowUpRight, 
  ArrowDownLeft, 
  TrendingUp,
  Search,
  Filter,
  Download
} from 'lucide-react';
import { cn } from '../lib/utils';

export const HistoryPage: React.FC = () => {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetch('/api/transactions')
      .then(res => res.json())
      .then(data => {
        setTransactions(data);
        setLoading(false);
      });
  }, []);

  const filteredTransactions = transactions.filter(tx => {
    const query = searchQuery.toLowerCase();
    const refId = `#PV-${tx.id.toString().padStart(6, '0')}`.toLowerCase();
    const amount = tx.amount.toString();
    const address = (tx.destination_address || '').toLowerCase();
    const type = tx.type.toLowerCase();
    const status = tx.status.toLowerCase();

    return refId.includes(query) || 
           amount.includes(query) || 
           address.includes(query) ||
           type.includes(query) ||
           status.includes(query);
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold">Transaction History</h2>
          <p className="text-zinc-500 mt-1">A complete record of your financial activities.</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-sm font-medium hover:bg-zinc-800 transition-all">
          <Download size={18} />
          Export CSV
        </button>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden">
        <div className="p-6 border-b border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={16} />
              <input 
                type="text"
                placeholder="Search by ID, address, or amount..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-zinc-950 border border-zinc-800 rounded-lg py-2 pl-9 pr-4 focus:outline-none focus:ring-1 focus:ring-blue-500/50 transition-all text-xs w-full sm:w-64"
              />
            </div>
            <button className="p-2 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-500 hover:text-white transition-all">
              <Filter size={16} />
            </button>
          </div>
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-zinc-950/30 text-zinc-500 text-[10px] uppercase tracking-widest">
                <th className="px-8 py-4 font-bold">Type</th>
                <th className="px-8 py-4 font-bold">Amount</th>
                <th className="px-8 py-4 font-bold">Date</th>
                <th className="px-8 py-4 font-bold">Status</th>
                <th className="px-8 py-4 font-bold">Details</th>
                <th className="px-8 py-4 font-bold">Performance</th>
                <th className="px-8 py-4 font-bold text-right">Reference</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/50">
              {filteredTransactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-zinc-800/20 transition-colors">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "w-8 h-8 rounded-lg flex items-center justify-center",
                        tx.type === 'deposit' ? "bg-blue-500/10 text-blue-500" : 
                        tx.type === 'investment' ? "bg-indigo-500/10 text-indigo-500" :
                        "bg-zinc-500/10 text-zinc-500"
                      )}>
                        {tx.type === 'deposit' ? <ArrowDownLeft size={16} /> : 
                         tx.type === 'investment' ? <TrendingUp size={16} /> :
                         <ArrowUpRight size={16} />}
                      </div>
                      <span className="text-sm font-bold capitalize">{tx.type}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className={cn(
                      "text-sm font-bold",
                      tx.type === 'deposit' ? "text-blue-500" : "text-zinc-100"
                    )}>
                      {tx.type === 'deposit' ? '+' : '-'}${tx.amount.toLocaleString()}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-sm text-zinc-400">
                    {new Date(tx.created_at).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex flex-col gap-1">
                      <span className={cn(
                        "text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-md w-fit",
                        tx.status === 'completed' ? "bg-blue-500/10 text-blue-500" : 
                        tx.status === 'pending' ? "bg-orange-500/10 text-orange-500" :
                        "bg-red-500/10 text-red-500"
                      )}>
                        {tx.status}
                      </span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex flex-col gap-2">
                      {tx.type === 'withdrawal' && tx.destination_address && (
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-tighter">To Address</span>
                          <code className="text-[10px] font-mono text-zinc-400 bg-zinc-950 px-2 py-1 rounded border border-zinc-800 truncate max-w-[150px]">
                            {tx.destination_address}
                          </code>
                        </div>
                      )}
                      {tx.admin_comment && (
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-tighter">Admin Note</span>
                          <p className="text-[10px] text-zinc-400 italic max-w-[150px] line-clamp-2">
                            "{tx.admin_comment}"
                          </p>
                        </div>
                      )}
                      {!tx.destination_address && !tx.admin_comment && (
                        <span className="text-zinc-700 text-xs">—</span>
                      )}
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className="text-zinc-700 text-xs">—</span>
                  </td>
                  <td className="px-8 py-5 text-right font-mono text-[10px] text-zinc-600">
                    #PV-{tx.id.toString().padStart(6, '0')}
                  </td>
                </tr>
              ))}
              {filteredTransactions.length === 0 && !loading && (
                <tr>
                  <td colSpan={7} className="px-8 py-20 text-center text-zinc-500 text-sm">
                    No transactions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile View */}
        <div className="md:hidden divide-y divide-zinc-800/50">
          {filteredTransactions.map((tx) => (
            <div key={tx.id} className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center",
                    tx.type === 'deposit' ? "bg-blue-500/10 text-blue-500" : 
                    tx.type === 'investment' ? "bg-indigo-500/10 text-indigo-500" :
                    "bg-zinc-500/10 text-zinc-500"
                  )}>
                    {tx.type === 'deposit' ? <ArrowDownLeft size={20} /> : 
                     tx.type === 'investment' ? <TrendingUp size={20} /> :
                     <ArrowUpRight size={20} />}
                  </div>
                  <div>
                    <p className="text-sm font-bold capitalize">{tx.type}</p>
                    <p className="text-[10px] text-zinc-500">#PV-{tx.id.toString().padStart(6, '0')}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={cn(
                    "text-sm font-bold",
                    tx.type === 'deposit' ? "text-blue-500" : "text-zinc-100"
                  )}>
                    {tx.type === 'deposit' ? '+' : '-'}${tx.amount.toLocaleString()}
                  </p>
                  <span className={cn(
                    "text-[8px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded bg-zinc-950 border border-zinc-800",
                    tx.status === 'completed' ? "text-blue-500" : 
                    tx.status === 'pending' ? "text-orange-500" :
                    "text-red-500"
                  )}>
                    {tx.status}
                  </span>
                </div>
              </div>
              
              <div className="flex items-center justify-between text-[10px] text-zinc-500">
                <span>{new Date(tx.created_at).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</span>
              </div>
            </div>
          ))}
          {filteredTransactions.length === 0 && !loading && (
            <div className="px-8 py-20 text-center text-zinc-500 text-sm">
              No transactions found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
