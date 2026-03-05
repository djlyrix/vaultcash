import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  ShieldCheck, 
  Smartphone, 
  CheckCircle2, 
  AlertCircle,
  QrCode,
  Lock
} from 'lucide-react';
import { cn } from '../lib/utils';

export const SecurityPage: React.FC = () => {
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const setup2FA = async () => {
    const res = await fetch('/api/auth/2fa/setup', { method: 'POST' });
    const data = await res.json();
    setQrCodeUrl(data.qrCodeUrl);
  };

  const enable2FA = async () => {
    setLoading(true);
    const res = await fetch('/api/auth/2fa/enable', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    });
    const data = await res.json();
    if (res.ok) {
      setMessage({ type: 'success', text: 'Two-Factor Authentication enabled successfully!' });
      setQrCodeUrl(null);
      setToken('');
    } else {
      setMessage({ type: 'error', text: data.error || 'Verification failed' });
    }
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10">
      <div>
        <h2 className="text-3xl font-bold">Security Settings</h2>
        <p className="text-zinc-500 mt-1">Protect your account with advanced security measures.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 space-y-6">
          <div className="w-12 h-12 bg-emerald-500/10 text-emerald-500 rounded-2xl flex items-center justify-center">
            <ShieldCheck size={24} />
          </div>
          <div>
            <h3 className="text-xl font-bold">Two-Factor Authentication</h3>
            <p className="text-zinc-500 text-sm mt-2">Add an extra layer of security to your account by requiring a code from your Google Authenticator app.</p>
          </div>

          {!qrCodeUrl ? (
            <button 
              onClick={setup2FA}
              className="w-full bg-zinc-800 hover:bg-zinc-700 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2"
            >
              <Smartphone size={18} />
              Setup 2FA
            </button>
          ) : (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-6"
            >
              <div className="bg-white p-4 rounded-2xl w-fit mx-auto">
                <img src={qrCodeUrl} alt="2FA QR Code" className="w-48 h-48" />
              </div>
              <p className="text-xs text-zinc-500 text-center">Scan this QR code with your Google Authenticator app, then enter the 6-digit code below.</p>
              
              <div className="space-y-4">
                <input 
                  type="text"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="000000"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3 px-4 text-center text-2xl tracking-[0.5em] font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
                />
                <button 
                  onClick={enable2FA}
                  disabled={loading || token.length !== 6}
                  className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-black font-bold py-3 rounded-xl transition-all"
                >
                  {loading ? 'Verifying...' : 'Verify & Enable'}
                </button>
              </div>
            </motion.div>
          )}

          {message && (
            <div className={cn(
              "p-4 rounded-xl flex items-center gap-3",
              message.type === 'success' ? "bg-emerald-500/10 text-emerald-500" : "bg-red-500/10 text-red-500"
            )}>
              {message.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
              <p className="text-sm font-medium">{message.text}</p>
            </div>
          )}
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 space-y-6">
          <div className="w-12 h-12 bg-blue-500/10 text-blue-500 rounded-2xl flex items-center justify-center">
            <Lock size={24} />
          </div>
          <div>
            <h3 className="text-xl font-bold">Password Management</h3>
            <p className="text-zinc-500 text-sm mt-2">Regularly updating your password helps keep your account secure from unauthorized access.</p>
          </div>
          <button className="w-full bg-zinc-800 hover:bg-zinc-700 text-white font-bold py-3 rounded-xl transition-all">
            Change Password
          </button>
        </div>
      </div>
    </div>
  );
};
