import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  ArrowUpRight, 
  ArrowDownLeft, 
  Plus, 
  Copy, 
  Check,
  ExternalLink,
  Wallet as WalletIcon
} from 'lucide-react';
import { cn } from '../lib/utils';

export const WalletPage: React.FC = () => {
  const [wallet, setWallet] = useState<any>(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchWallet = async () => {
    const res = await fetch('/api/wallet');
    const data = await res.json();
    setWallet(data);
  };

  useEffect(() => {
    fetchWallet();
  }, []);

  const copyAddress = () => {
    navigator.clipboard.writeText(wallet?.address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawAddress, setWithdrawAddress] = useState('');
  const [withdrawLoading, setWithdrawLoading] = useState(false);

  const handleWithdraw = async () => {
    if (!withdrawAmount || !withdrawAddress) return;
    setWithdrawLoading(true);
    const res = await fetch('/api/withdraw', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        amount: parseFloat(withdrawAmount),
        address: withdrawAddress 
      }),
    });
    if (res.ok) {
      setWithdrawAmount('');
      setWithdrawAddress('');
      fetchWallet();
    } else {
      const data = await res.json();
      alert(data.error || 'Withdrawal failed');
    }
    setWithdrawLoading(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold">My Wallet</h2>
          <p className="text-zinc-500 mt-1 text-sm sm:text-base">Manage your funds and assets securely.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Wallet Card */}
        <div className="lg:col-span-2 space-y-6">
          <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-6 sm:p-8 text-white shadow-2xl shadow-blue-600/20">
            <div className="absolute top-0 right-0 p-8 opacity-20 hidden sm:block">
              <WalletIcon size={120} />
            </div>
            
            <div className="relative z-10">
              <p className="text-xs sm:text-sm font-medium opacity-80 uppercase tracking-wider">Total Balance</p>
              <h3 className="text-4xl sm:text-5xl font-bold mt-2">${wallet?.balance_usd?.toLocaleString(undefined, { minimumFractionDigits: 2 })}</h3>
              
              <div className="mt-8 sm:mt-10">
                <p className="text-[10px] sm:text-xs font-medium opacity-80 uppercase tracking-wider mb-2">Wallet Address</p>
                <div className="flex items-center gap-2 bg-black/10 backdrop-blur-md rounded-xl p-2 sm:p-3 border border-white/10">
                  <code className="text-[10px] sm:text-sm font-mono truncate flex-1">{wallet?.address}</code>
                  <button 
                    onClick={copyAddress}
                    className="p-1.5 sm:p-2 hover:bg-white/20 rounded-lg transition-colors flex-shrink-0"
                  >
                    {copied ? <Check size={16} /> : <Copy size={16} />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Withdrawal Form */}
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-6 sm:p-8">
            <h4 className="text-lg sm:text-xl font-bold mb-6 flex items-center gap-2">
              <ArrowUpRight className="text-blue-500" />
              Withdraw Funds
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-2 block">Amount (USD)</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500">$</span>
                    <input 
                      type="number"
                      value={withdrawAmount}
                      onChange={(e) => setWithdrawAmount(e.target.value)}
                      placeholder="0.00"
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3 pl-8 pr-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-2 block">Destination Address</label>
                  <input 
                    type="text"
                    value={withdrawAddress}
                    onChange={(e) => setWithdrawAddress(e.target.value)}
                    placeholder="0x..."
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all font-mono text-sm"
                  />
                </div>
              </div>
              <div className="flex flex-col justify-end">
                <button 
                  onClick={handleWithdraw}
                  disabled={withdrawLoading || !withdrawAmount || !withdrawAddress}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2"
                >
                  <ArrowUpRight size={20} />
                  {withdrawLoading ? 'Processing...' : 'Request Withdrawal'}
                </button>
                <p className="text-[10px] text-zinc-500 mt-4 text-center">
                  Withdrawals are processed within 24 hours after admin approval.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
