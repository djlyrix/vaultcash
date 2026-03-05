import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Plus, 
  Image as ImageIcon, 
  ShieldCheck, 
  Zap, 
  CheckCircle2, 
  AlertCircle,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { cn } from '../lib/utils';

const NFT_COLLECTIONS: any[] = [];

export const NFTPage: React.FC = () => {
  const [nfts, setNfts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [balance, setBalance] = useState(0);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [showMintForm, setShowMintForm] = useState(false);
  const [mintName, setMintName] = useState('');
  const [mintImageUrl, setMintImageUrl] = useState('');
  const [mintPrice, setMintPrice] = useState('');

  const fetchData = async () => {
    const [walletRes, nftsRes] = await Promise.all([
      fetch('/api/wallet'),
      fetch('/api/nfts')
    ]);
    const walletData = await walletRes.json();
    const nftsData = await nftsRes.json();
    setBalance(walletData.balance_usd);
    setNfts(nftsData);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleMint = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!mintName || !mintImageUrl || !mintPrice) return;
    
    setLoading(true);
    setMessage(null);

    const res = await fetch('/api/nfts/mint', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: mintName, imageUrl: mintImageUrl, price: parseFloat(mintPrice) }),
    });

    if (res.ok) {
      setMessage({ type: 'success', text: `Successfully minted ${mintName}!` });
      setMintName('');
      setMintImageUrl('');
      setMintPrice('');
      setShowMintForm(false);
      fetchData();
    } else {
      const data = await res.json();
      setMessage({ type: 'error', text: data.error || 'Minting failed' });
    }
    setLoading(false);
  };

  return (
    <div className="space-y-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold">NFT Minting</h2>
          <p className="text-zinc-500 mt-1 text-sm sm:text-base">Mint exclusive digital assets directly from your vault.</p>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setShowMintForm(!showMintForm)}
            className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-all flex items-center gap-2"
          >
            <Plus size={18} />
            Mint New NFT
          </button>
          <div className="px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-xl">
            <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">Available Balance</p>
            <p className="text-lg font-bold text-blue-500">${balance.toLocaleString()}</p>
          </div>
        </div>
      </div>

      {showMintForm && (
        <motion.div 
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 overflow-hidden"
        >
          <form onSubmit={handleMint} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-2 block">NFT Name</label>
                <input 
                  type="text"
                  value={mintName}
                  onChange={(e) => setMintName(e.target.value)}
                  placeholder="e.g. Cyber Vault #001"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                  required
                />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-2 block">Image URL</label>
                <input 
                  type="url"
                  value={mintImageUrl}
                  onChange={(e) => setMintImageUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                  required
                />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-2 block">Mint Price (USD)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500">$</span>
                  <input 
                    type="number"
                    value={mintPrice}
                    onChange={(e) => setMintPrice(e.target.value)}
                    placeholder="0.00"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3 pl-8 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                    required
                  />
                </div>
              </div>
            </div>
            
            <div className="flex justify-end gap-3">
              <button 
                type="button"
                onClick={() => setShowMintForm(false)}
                className="px-6 py-2 text-sm font-medium text-zinc-500 hover:text-white transition-all"
              >
                Cancel
              </button>
              <button 
                type="submit"
                disabled={loading}
                className="px-6 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-all disabled:opacity-50"
              >
                {loading ? 'Minting...' : 'Confirm Mint'}
              </button>
            </div>
          </form>
        </motion.div>
      )}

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

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {NFT_COLLECTIONS.map((nft) => (
          <motion.div
            key={nft.id}
            whileHover={{ y: -5 }}
            className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden group"
          >
            <div className="aspect-square relative overflow-hidden">
              <img 
                src={nft.image} 
                alt={nft.name} 
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-6">
                <button 
                  onClick={() => handleMint(nft)}
                  disabled={loading}
                  className="w-full bg-white text-black font-bold py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-zinc-200 transition-colors"
                >
                  <Sparkles size={18} />
                  Mint Now
                </button>
              </div>
            </div>
            <div className="p-6">
              <h3 className="font-bold text-lg truncate">{nft.name}</h3>
              <div className="flex items-center justify-between mt-2">
                <span className="text-zinc-500 text-sm">Mint Price</span>
                <span className="font-bold text-blue-500">${nft.price.toLocaleString()}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="pt-12 border-t border-zinc-800/50">
        <h3 className="text-2xl font-bold mb-8 flex items-center gap-3">
          <ImageIcon className="text-blue-500" />
          Your Collection
        </h3>
        
        {nfts.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {nfts.map((nft) => (
              <div key={nft.id} className="bg-zinc-900/50 border border-zinc-800 rounded-2xl overflow-hidden">
                <div className="aspect-square">
                  <img src={nft.image_url} alt={nft.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
                <div className="p-3">
                  <p className="text-[10px] font-bold truncate">{nft.name}</p>
                  <p className="text-[8px] text-zinc-500 mt-1">Minted: {new Date(nft.created_at).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-20 bg-zinc-900/20 border border-dashed border-zinc-800 rounded-3xl flex flex-col items-center justify-center text-center px-6">
            <div className="w-16 h-16 bg-zinc-900 rounded-full flex items-center justify-center mb-4 text-zinc-700">
              <ImageIcon size={32} />
            </div>
            <h4 className="text-zinc-400 font-bold">No NFTs minted yet</h4>
            <p className="text-zinc-600 text-sm mt-1 max-w-xs">Start your collection by minting one of our exclusive digital assets.</p>
          </div>
        )}
      </div>
    </div>
  );
};
