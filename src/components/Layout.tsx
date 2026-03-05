import React from 'react';
import { motion } from 'motion/react';
import { 
  LayoutDashboard, 
  Wallet, 
  TrendingUp, 
  History, 
  ShieldCheck, 
  Settings, 
  LogOut,
  Menu,
  X,
  UserCircle,
  Sparkles,
  Users,
  MessageCircle
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { cn } from '../lib/utils';

interface SidebarItemProps {
  icon: React.ElementType;
  label: string;
  active?: boolean;
  onClick: () => void;
}

const SidebarItem: React.FC<SidebarItemProps> = ({ icon: Icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={cn(
      "flex items-center w-full gap-3 px-4 py-3 rounded-xl transition-all duration-200",
      active 
        ? "bg-blue-600/10 text-blue-500 border border-blue-600/20" 
        : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"
    )}
  >
    <Icon size={20} />
    <span className="font-medium">{label}</span>
  </button>
);

export const Layout: React.FC<{ children: React.ReactNode, activeTab: string, setActiveTab: (tab: string) => void }> = ({ children, activeTab, setActiveTab }) => {
  const { user, logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'wallet', label: 'Wallet', icon: Wallet },
    { id: 'invest', label: 'Invest', icon: TrendingUp },
    { id: 'nft', label: 'NFT Minting', icon: Sparkles },
    { id: 'copytrade', label: 'Copy Trade', icon: Users },
    { id: 'history', label: 'History', icon: History },
    { id: 'security', label: 'Security', icon: ShieldCheck },
  ];

  if (user?.role === 'admin') {
    menuItems.push({ id: 'admin', label: 'Admin Panel', icon: Settings });
  }

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-white flex">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 w-72 bg-[#111114] border-r border-zinc-800/50 z-50 transition-transform duration-300 lg:relative lg:translate-x-0",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-6 flex flex-col h-full">
          <div className="flex items-center gap-2 mb-10">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <TrendingUp className="text-white" size={20} />
            </div>
            <h1 className="text-xl font-bold tracking-tight">VaultCash</h1>
          </div>

          <nav className="flex-1 space-y-2">
            {menuItems.map((item) => (
              <SidebarItem
                key={item.id}
                icon={item.icon}
                label={item.label}
                active={activeTab === item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsSidebarOpen(false);
                }}
              />
            ))}
            <a 
              href="https://t.me/asher_hughes" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center w-full gap-3 px-4 py-3 rounded-xl text-zinc-400 hover:text-blue-400 hover:bg-blue-400/10 transition-all duration-200"
            >
              <MessageCircle size={20} />
              <span className="font-medium">Support / Report</span>
            </a>
          </nav>

          <div className="pt-6 border-t border-zinc-800/50">
            <div className="flex items-center gap-3 px-4 py-3 mb-4">
              <UserCircle className="text-zinc-500" size={32} />
              <div className="overflow-hidden">
                <p className="text-sm font-medium truncate">{user?.email}</p>
                <p className="text-xs text-zinc-500 capitalize">{user?.role}</p>
              </div>
            </div>
            <button
              onClick={logout}
              className="flex items-center w-full gap-3 px-4 py-3 text-zinc-400 hover:text-red-400 hover:bg-red-400/10 rounded-xl transition-all"
            >
              <LogOut size={20} />
              <span className="font-medium">Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-zinc-800/50 bg-[#0A0A0B]/80 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between px-4 sm:px-6">
          <button 
            className="lg:hidden p-2 -ml-2 text-zinc-400 hover:text-white"
            onClick={() => setIsSidebarOpen(true)}
          >
            <Menu size={24} />
          </button>
          
          <div className="flex items-center gap-2 sm:gap-4 ml-auto">
            <div className="flex items-center gap-2 px-2 sm:px-3 py-1 sm:py-1.5 bg-zinc-900 border border-zinc-800 rounded-full">
              <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-blue-500 rounded-full animate-pulse" />
              <span className="text-[10px] sm:text-xs font-medium text-zinc-400">Mainnet</span>
            </div>
          </div>
        </header>

        <div className="p-4 sm:p-6 lg:p-10 max-w-7xl mx-auto w-full">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {children}
          </motion.div>
        </div>
      </main>
    </div>
  );
};
