import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  TrendingUp, 
  Shield, 
  Zap, 
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Target,
  Plus,
  Trash2
} from 'lucide-react';
import { cn } from '../lib/utils';

const plans = [
  {
    name: 'Starter',
    roi: '5%',
    min: 100,
    duration: '7 Days',
    icon: Shield,
    color: 'blue',
    description: 'Perfect for beginners starting their investment journey.'
  },
  {
    name: 'Pro',
    roi: '12%',
    min: 1000,
    duration: '30 Days',
    icon: Zap,
    color: 'blue',
    description: 'Optimized for consistent growth and higher returns.'
  },
  {
    name: 'Whale',
    roi: '25%',
    min: 10000,
    duration: '90 Days',
    icon: TrendingUp,
    color: 'purple',
    description: 'Maximum yield for high-capital institutional investors.'
  }
];

export const InvestPage: React.FC = () => {
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [balance, setBalance] = useState(0);
  const [totalInvested, setTotalInvested] = useState(0);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // Goals state
  const [goals, setGoals] = useState<any[]>([]);
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [newGoalName, setNewGoalName] = useState('');
  const [newGoalTarget, setNewGoalTarget] = useState('');
  const [goalToDelete, setGoalToDelete] = useState<any | null>(null);

  const fetchData = async () => {
    const [walletRes, investmentsRes, goalsRes] = await Promise.all([
      fetch('/api/wallet'),
      fetch('/api/investments'),
      fetch('/api/goals')
    ]);
    
    const walletData = await walletRes.json();
    const investmentsData = await investmentsRes.json();
    const goalsData = await goalsRes.json();

    setBalance(walletData.balance_usd);
    setTotalInvested(investmentsData.reduce((acc: number, inv: any) => acc + inv.amount, 0));
    setGoals(goalsData);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleInvest = async () => {
    if (!selectedPlan || !amount) return;
    setLoading(true);
    setMessage(null);

    const res = await fetch('/api/invest', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ planName: selectedPlan, amount: parseFloat(amount) }),
    });

    const data = await res.json();
    if (res.ok) {
      setMessage({ type: 'success', text: 'Investment successful!' });
      setAmount('');
      setSelectedPlan(null);
      fetchData();
    } else {
      setMessage({ type: 'error', text: data.error || 'Investment failed' });
    }
    setLoading(false);
  };

  const handleAddGoal = async () => {
    if (!newGoalName || !newGoalTarget) return;
    const res = await fetch('/api/goals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newGoalName, targetAmount: parseFloat(newGoalTarget) }),
    });
    if (res.ok) {
      setNewGoalName('');
      setNewGoalTarget('');
      setShowGoalForm(false);
      fetchData();
    }
  };

  const handleDeleteGoal = async () => {
    if (!goalToDelete) return;
    const res = await fetch(`/api/goals/${goalToDelete.id}`, { method: 'DELETE' });
    if (res.ok) {
      setGoalToDelete(null);
      fetchData();
    }
  };

  const currentPortfolioValue = balance + totalInvested;

  return (
    <div className="space-y-12">
      {/* Delete Confirmation Modal */}
      {goalToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 max-w-md w-full shadow-2xl"
          >
            <div className="w-16 h-16 bg-red-500/10 text-red-500 rounded-2xl flex items-center justify-center mb-6">
              <AlertCircle size={32} />
            </div>
            <h3 className="text-2xl font-bold mb-2">Delete Goal?</h3>
            <p className="text-zinc-500 mb-8">
              Are you sure you want to delete "<span className="text-zinc-200 font-medium">{goalToDelete.name}</span>"? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button 
                onClick={() => setGoalToDelete(null)}
                className="flex-1 px-6 py-3 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl font-bold transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={handleDeleteGoal}
                className="flex-1 px-6 py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold transition-all"
              >
                Delete
              </button>
            </div>
          </motion.div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold">Investment Engine</h2>
          <p className="text-zinc-500 mt-1 text-sm sm:text-base">Choose a plan that fits your financial goals.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {plans.map((plan) => {
          const Icon = plan.icon;
          const isSelected = selectedPlan === plan.name;
          
          return (
            <motion.div
              key={plan.name}
              whileHover={{ y: -5 }}
              onClick={() => setSelectedPlan(plan.name)}
              className={cn(
                "cursor-pointer p-8 rounded-3xl border transition-all duration-300 relative overflow-hidden group",
                isSelected 
                  ? "bg-zinc-900 border-blue-600/50 ring-1 ring-blue-600/50" 
                  : "bg-zinc-900/40 border-zinc-800 hover:border-zinc-700"
              )}
            >
              {isSelected && (
                <div className="absolute top-4 right-4 text-blue-500">
                  <CheckCircle2 size={24} />
                </div>
              )}
              
              <div className={cn(
                "w-12 h-12 rounded-2xl flex items-center justify-center mb-6 transition-colors",
                plan.color === 'emerald' ? "bg-blue-500/10 text-blue-500" :
                plan.color === 'blue' ? "bg-blue-500/10 text-blue-500" :
                "bg-purple-500/10 text-purple-500"
              )}>
                <Icon size={24} />
              </div>

              <h3 className="text-xl font-bold">{plan.name}</h3>
              <p className="text-zinc-500 text-sm mt-2 leading-relaxed">{plan.description}</p>
              
              <div className="mt-8 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-zinc-500 text-sm">ROI</span>
                  <span className="font-bold text-blue-500">{plan.roi}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-zinc-500 text-sm">Min. Deposit</span>
                  <span className="font-bold">${plan.min.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-zinc-500 text-sm">Duration</span>
                  <span className="font-medium">{plan.duration}</span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {selectedPlan && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 max-w-2xl mx-auto"
        >
          <div className="flex items-center gap-4 mb-8">
            <div className="w-10 h-10 bg-blue-600/10 text-blue-500 rounded-full flex items-center justify-center">
              <TrendingUp size={20} />
            </div>
            <div>
              <h4 className="font-bold">Invest in {selectedPlan} Plan</h4>
              <p className="text-sm text-zinc-500">Available Balance: ${balance.toLocaleString()}</p>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-2 block">Investment Amount</label>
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
            </div>

            {message && (
              <div className={cn(
                "p-4 rounded-xl flex items-center gap-3",
                message.type === 'success' ? "bg-blue-600/10 text-blue-500" : "bg-red-500/10 text-red-500"
              )}>
                {message.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
                <p className="text-sm font-medium">{message.text}</p>
              </div>
            )}

            <button 
              onClick={handleInvest}
              disabled={loading || !amount}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 text-lg"
            >
              {loading ? 'Processing...' : 'Confirm Investment'}
              <ArrowRight size={20} />
            </button>
          </div>
        </motion.div>
      )}

      {/* Financial Goals Section */}
      <div className="space-y-8 pt-8 border-t border-zinc-800/50">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-2xl font-bold flex items-center gap-3">
              <Target className="text-blue-500" />
              Financial Goals
            </h3>
            <p className="text-zinc-500 mt-1">Track your progress towards major life milestones.</p>
          </div>
          <button 
            onClick={() => setShowGoalForm(!showGoalForm)}
            className="flex items-center gap-2 px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-sm font-medium hover:bg-zinc-800 transition-all"
          >
            <Plus size={18} />
            Add New Goal
          </button>
        </div>

        {showGoalForm && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 overflow-hidden"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-2 block">Goal Name</label>
                <input 
                  type="text"
                  value={newGoalName}
                  onChange={(e) => setNewGoalName(e.target.value)}
                  placeholder="e.g. New House, Retirement, Dream Car"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-2 block">Target Amount (USD)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500">$</span>
                  <input 
                    type="number"
                    value={newGoalTarget}
                    onChange={(e) => setNewGoalTarget(e.target.value)}
                    placeholder="0.00"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3 pl-8 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                  />
                </div>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button 
                onClick={() => setShowGoalForm(false)}
                className="px-6 py-2 text-sm font-medium text-zinc-500 hover:text-white transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={handleAddGoal}
                className="px-6 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-all"
              >
                Create Goal
              </button>
            </div>
          </motion.div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {goals.map((goal) => {
            const progress = Math.min((currentPortfolioValue / goal.target_amount) * 100, 100);
            
            return (
              <div key={goal.id} className="bg-zinc-900/40 border border-zinc-800 rounded-3xl p-8 group relative">
                <button 
                  onClick={() => setGoalToDelete(goal)}
                  className="absolute top-6 right-6 p-2 text-zinc-600 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                >
                  <Trash2 size={18} />
                </button>

                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 bg-blue-600/10 text-blue-500 rounded-2xl flex items-center justify-center">
                    <Target size={24} />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold">{goal.name}</h4>
                    <p className="text-sm text-zinc-500">Target: ${goal.target_amount.toLocaleString()}</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-end">
                    <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Progress</span>
                    <span className="text-lg font-bold text-blue-500">{progress.toFixed(1)}%</span>
                  </div>
                  <div className="h-3 bg-zinc-950 rounded-full overflow-hidden border border-zinc-800">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                      className="h-full bg-gradient-to-r from-blue-700 to-blue-500"
                    />
                  </div>
                  <div className="flex justify-between text-[10px] font-medium text-zinc-600 uppercase tracking-widest">
                    <span>$0</span>
                    <span>${goal.target_amount.toLocaleString()}</span>
                  </div>
                </div>

                <div className="mt-6 pt-6 border-t border-zinc-800/50 flex items-center justify-between">
                  <span className="text-xs text-zinc-500 italic">Based on current portfolio value</span>
                  <span className="text-sm font-bold text-zinc-300">${currentPortfolioValue.toLocaleString()} / ${goal.target_amount.toLocaleString()}</span>
                </div>
              </div>
            );
          })}
          {goals.length === 0 && !showGoalForm && (
            <div className="md:col-span-2 py-16 sm:py-20 bg-zinc-900/20 border border-dashed border-zinc-800 rounded-3xl flex flex-col items-center justify-center text-center px-6">
              <div className="w-16 h-16 bg-zinc-900 rounded-full flex items-center justify-center mb-4 text-zinc-700">
                <Target size={32} />
              </div>
              <h4 className="text-zinc-400 font-bold">No goals set yet</h4>
              <p className="text-zinc-600 text-sm mt-1 max-w-xs">Define your financial milestones and we'll help you track your journey.</p>
              <button 
                onClick={() => setShowGoalForm(true)}
                className="mt-6 text-blue-500 text-sm font-bold hover:underline"
              >
                Set your first goal
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
