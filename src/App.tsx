import React, { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Layout } from './components/Layout';
import { DashboardPage } from './pages/Dashboard';
import { WalletPage } from './pages/Wallet';
import { InvestPage } from './pages/Invest';
import { AdminPage } from './pages/Admin';
import { SecurityPage } from './pages/Security';
import { AuthPage } from './pages/Auth';
import { NFTPage } from './pages/NFT';
import { CopyTradePage } from './pages/CopyTrade';

import { HistoryPage } from './pages/History';

const AppContent: React.FC = () => {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0B] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <DashboardPage />;
      case 'wallet': return <WalletPage />;
      case 'invest': return <InvestPage />;
      case 'nft': return <NFTPage />;
      case 'copytrade': return <CopyTradePage />;
      case 'history': return <HistoryPage />;
      case 'security': return <SecurityPage />;
      case 'admin': return <AdminPage />;
      default: return <DashboardPage />;
    }
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {renderContent()}
    </Layout>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
