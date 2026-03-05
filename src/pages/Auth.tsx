import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  TrendingUp, 
  ArrowRight, 
  Mail, 
  Lock, 
  ShieldCheck, 
  AlertCircle,
  Phone,
  Apple,
  ChevronLeft,
  User
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { cn } from '../lib/utils';

type AuthState = 'welcome' | 'login' | 'register' | '2fa';

export const AuthPage: React.FC = () => {
  const [authState, setAuthState] = useState<AuthState>('welcome');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (authState === 'login' || authState === '2fa') {
        const res = await login({ email, password, token });
        if (res.requires2FA) {
          setAuthState('2fa');
        } else if (res.error) {
          setError(res.error);
        }
      } else if (authState === 'register') {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password, username }),
        });
        const data = await res.json();
        if (res.ok) {
          setAuthState('login');
          setError('');
        } else {
          setError(data.error);
        }
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const renderWelcome = () => (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="w-full max-w-md flex flex-col items-center text-center z-10"
    >
      {/* Immersive 3D Visual Section */}
      <div className="relative w-56 h-56 sm:w-72 sm:h-72 mb-10 sm:mb-16 perspective-1000">
        <motion.div
          animate={{ 
            rotateY: [0, 360],
            rotateX: [0, 15, 0, -15, 0],
          }}
          transition={{ 
            duration: 20, 
            repeat: Infinity, 
            ease: "linear" 
          }}
          className="absolute inset-0 flex items-center justify-center"
        >
          {/* Outer Ring */}
          <div className="absolute w-full h-full border border-blue-500/20 rounded-full animate-pulse" />
          <div className="absolute w-[90%] h-[90%] border border-indigo-500/10 rounded-full rotate-45" />
          
          {/* Particle System */}
          <div className="absolute inset-0">
            {Array.from({ length: 24 }).map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-0.5 h-0.5 sm:w-1 sm:h-1 bg-blue-400 rounded-full"
                animate={{
                  x: [Math.cos(i) * 80, Math.cos(i) * 120, Math.cos(i) * 80],
                  y: [Math.sin(i) * 80, Math.sin(i) * 120, Math.sin(i) * 80],
                  opacity: [0.2, 0.8, 0.2],
                  scale: [1, 1.5, 1],
                }}
                transition={{
                  duration: 3 + Math.random() * 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: i * 0.1
                }}
                style={{
                  left: '50%',
                  top: '50%',
                }}
              />
            ))}
          </div>

          {/* Core Element */}
          <motion.div 
            whileHover={{ scale: 1.1, rotate: 5 }}
            className="relative w-20 h-20 sm:w-24 sm:h-24 bg-gradient-to-br from-white to-zinc-400 rounded-3xl shadow-[0_0_50px_rgba(255,255,255,0.2)] flex items-center justify-center overflow-hidden group"
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-blue-600/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <User className="text-black relative z-10" size={32} />
          </motion.div>
        </motion.div>

        {/* Floating Labels */}
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-4 -right-4 bg-blue-600/20 backdrop-blur-md border border-blue-500/30 px-3 py-1 rounded-full text-[10px] font-bold tracking-widest text-blue-400"
        >
          SECURE
        </motion.div>
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute -bottom-4 -left-4 bg-zinc-900/50 backdrop-blur-md border border-zinc-800 px-3 py-1 rounded-full text-[10px] font-bold tracking-widest text-zinc-500"
        >
          VAULT v2.0
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <h1 className="text-5xl sm:text-6xl font-black mb-4 tracking-tighter bg-clip-text text-transparent bg-gradient-to-b from-white to-zinc-500">
          VaultCash
        </h1>
        <p className="text-zinc-500 text-base sm:text-lg mb-10 sm:mb-12 font-medium">Your journey starts from here</p>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="w-full space-y-3 sm:space-y-4"
      >
        <button 
          onClick={() => setAuthState('login')}
          className="w-full bg-white text-black font-black py-4 sm:py-5 rounded-2xl hover:bg-zinc-200 transition-all flex items-center justify-center gap-2 text-base sm:text-lg shadow-[0_0_30px_rgba(255,255,255,0.1)] active:scale-[0.98]"
        >
          Continue with Phone
        </button>
        <button 
          onClick={() => setAuthState('login')}
          className="w-full bg-zinc-900/80 backdrop-blur-md text-white font-bold py-4 sm:py-5 rounded-2xl hover:bg-zinc-800 transition-all flex items-center justify-center gap-3 border border-zinc-800 active:scale-[0.98]"
        >
          <Apple size={20} fill="currentColor" />
          Continue with Apple
        </button>
      </motion.div>

      <motion.p 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="mt-12 text-[10px] text-zinc-600 max-w-[240px] leading-relaxed uppercase tracking-widest font-bold"
      >
        By pressing on "Continue with..." you agree to our <span className="text-zinc-400 underline cursor-pointer">Terms</span> and <span className="text-zinc-400 underline cursor-pointer">Privacy</span>
      </motion.p>
    </motion.div>
  );

  const renderLogin = () => (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="w-full max-w-md"
    >
      <button 
        onClick={() => setAuthState('welcome')}
        className="mb-8 w-10 h-10 rounded-full border border-zinc-800 flex items-center justify-center hover:bg-zinc-900 transition-colors"
      >
        <ChevronLeft size={20} />
      </button>

      <div className="flex flex-col items-center mb-12">
        <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-6">
          <img src="https://www.google.com/favicon.ico" alt="Google" className="w-8 h-8" />
        </div>
        <h2 className="text-3xl font-bold mb-2">Login</h2>
        <p className="text-zinc-500">Continue to Google</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-1">
          <input 
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-zinc-900/50 border border-zinc-800 rounded-2xl py-4 px-6 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all placeholder:text-zinc-600"
            placeholder="Email or Phone"
          />
        </div>

        <div className="space-y-1">
          <input 
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-zinc-900/50 border border-zinc-800 rounded-2xl py-4 px-6 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all placeholder:text-zinc-600"
            placeholder="Password"
          />
        </div>

        {error && (
          <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-3 text-red-500 text-sm">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <div className="flex justify-center">
          <button type="button" className="text-blue-500 text-sm font-medium hover:underline">
            Forget Account?
          </button>
        </div>

        <button 
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-blue-600/20"
        >
          {loading ? 'Processing...' : 'Next'}
        </button>
      </form>

      <div className="mt-8 text-center">
        <button 
          onClick={() => setAuthState('register')}
          className="text-zinc-500 hover:text-white text-sm transition-colors"
        >
          Don't have an account? <span className="text-blue-500 font-medium">Create one</span>
        </button>
      </div>
    </motion.div>
  );

  const renderRegister = () => (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="w-full max-w-md"
    >
      <button 
        onClick={() => setAuthState('welcome')}
        className="mb-8 w-10 h-10 rounded-full border border-zinc-800 flex items-center justify-center hover:bg-zinc-900 transition-colors"
      >
        <ChevronLeft size={20} />
      </button>

      <h2 className="text-4xl font-bold mb-2">Create an account</h2>
      <p className="text-zinc-500 mb-8">Sign up with</p>

      <div className="grid grid-cols-2 gap-4 mb-10">
        <button className="flex items-center justify-center gap-3 bg-zinc-900/50 border border-zinc-800 py-4 rounded-2xl hover:bg-zinc-800 transition-all">
          <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
          <span className="font-bold text-sm">Google</span>
        </button>
        <button className="flex items-center justify-center gap-3 bg-zinc-900/50 border border-zinc-800 py-4 rounded-2xl hover:bg-zinc-800 transition-all">
          <img src="https://www.facebook.com/favicon.ico" alt="Facebook" className="w-5 h-5" />
          <span className="font-bold text-sm">Facebook</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="space-y-1">
          <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider ml-1">Username</label>
          <input 
            type="text"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full bg-transparent border-b border-zinc-800 py-3 px-1 focus:outline-none focus:border-blue-500 transition-all placeholder:text-zinc-700"
            placeholder="username"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider ml-1">Email</label>
          <input 
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-transparent border-b border-zinc-800 py-3 px-1 focus:outline-none focus:border-blue-500 transition-all placeholder:text-zinc-700"
            placeholder="example@mail.com"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider ml-1">Password</label>
          <input 
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-transparent border-b border-zinc-800 py-3 px-1 focus:outline-none focus:border-blue-500 transition-all placeholder:text-zinc-700"
            placeholder="••••••••"
          />
        </div>

        {error && (
          <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-3 text-red-500 text-sm">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <button 
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-blue-600/20"
        >
          {loading ? 'Processing...' : 'Register'}
        </button>
      </form>

      <div className="mt-8 text-center">
        <button 
          onClick={() => setAuthState('login')}
          className="text-zinc-500 hover:text-white text-sm transition-colors"
        >
          Already have an account? <span className="text-blue-500 font-medium">Sign in</span>
        </button>
      </div>
    </motion.div>
  );

  const render2FA = () => (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="w-full max-w-md"
    >
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 shadow-2xl">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-emerald-500/10 text-emerald-500 rounded-2xl flex items-center justify-center mb-6">
            <ShieldCheck size={32} />
          </div>
          <h2 className="text-2xl font-bold mb-2">Security Verification</h2>
          <p className="text-zinc-500 text-center text-sm">Enter the 6-digit code from your authenticator app.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="relative">
            <input 
              type="text"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl py-5 px-4 text-center text-3xl tracking-[0.5em] font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
              placeholder="000000"
              maxLength={6}
            />
          </div>

          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-3 text-red-500 text-sm">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-black font-bold py-4 rounded-2xl transition-all"
          >
            {loading ? 'Verifying...' : 'Verify Token'}
          </button>
        </form>

        <button 
          onClick={() => setAuthState('login')}
          className="mt-6 w-full text-zinc-500 hover:text-white text-sm transition-colors"
        >
          Back to login
        </button>
      </div>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-[#050505] text-white flex items-center justify-center p-6 relative overflow-hidden">
      {/* Cinematic Background Effects */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Primary Glow */}
        <div className="absolute top-[-20%] left-[-10%] w-[70%] h-[70%] bg-blue-600/10 blur-[180px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[70%] h-[70%] bg-indigo-500/5 blur-[180px] rounded-full animate-pulse" style={{ animationDelay: '2s' }} />
        
        {/* Animated Grid / Stars */}
        <div className="absolute inset-0 opacity-[0.03]" 
          style={{ 
            backgroundImage: `radial-gradient(circle, white 1px, transparent 1px)`,
            backgroundSize: '40px 40px'
          }} 
        />
        
        {/* Noise Texture */}
        <div className="absolute inset-0 opacity-[0.02] mix-blend-overlay pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`
          }}
        />
      </div>

      <AnimatePresence mode="wait">
        {authState === 'welcome' && renderWelcome()}
        {authState === 'login' && renderLogin()}
        {authState === 'register' && renderRegister()}
        {authState === '2fa' && render2FA()}
      </AnimatePresence>
    </div>
  );
};
