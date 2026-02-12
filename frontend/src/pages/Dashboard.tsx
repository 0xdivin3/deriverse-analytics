import { useEffect } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { motion } from 'framer-motion';
import {
  DollarSign,
  Activity,
  Zap,
  Wallet
} from 'lucide-react';
import { useSolanaPortfolio } from '../hooks/useSolanaPortfolio';

const Dashboard = () => {
  const { connected } = useWallet();
  const { assets, loading, totalValue, refetch } = useSolanaPortfolio();

  useEffect(() => {
    if (connected) {
      refetch();
    }
  }, [connected, refetch]);

  if (!connected) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center"
        >
          <div className="w-24 h-24 mx-auto mb-6 relative">
            <Zap className="w-full h-full text-cyber-primary animate-pulse" />
            <div className="absolute inset-0 blur-2xl bg-cyber-primary opacity-50"></div>
          </div>
          <h2 className="text-3xl font-display font-bold mb-4">
            Connect Your Wallet
          </h2>
          <p className="text-cyber-muted text-lg">
            Connect your Solana wallet to view your portfolio dashboard
          </p>
        </motion.div>
      </div>
    );
  }

  const kpis = [
    {
      label: 'Portfolio Value',
      value: `$${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: DollarSign,
      color: 'primary'
    },
    {
      label: 'Active Positions',
      value: assets.length,
      icon: Wallet,
      color: 'success'
    },
    {
      label: 'Top Asset',
      value: assets.length > 0 ? assets.reduce((prev, current) => (prev.value > current.value) ? prev : current).symbol : 'N/A',
      icon: Activity,
      color: 'warning'
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="flex justify-between items-center"
      >
        <div>
          <h1 className="text-4xl font-display font-bold text-white mb-2">
            Dashboard
          </h1>
          <p className="text-cyber-muted">
            Overview of your connected wallet
          </p>
        </div>
        <button
          onClick={refetch}
          disabled={loading}
          className="px-6 py-3 bg-cyber-primary text-cyber-bg rounded-lg font-semibold
                     hover:bg-opacity-90 transition-all shadow-neon-blue
                     disabled:opacity-50 disabled:cursor-not-allowed
                     flex items-center space-x-2"
        >
          <Zap className="w-5 h-5" />
          <span>Refresh Data</span>
        </button>
      </motion.div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {kpis.map((kpi, index) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.label}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: index * 0.1 }}
              className="glass rounded-xl p-6 cyber-card relative overflow-hidden group"
            >
              <div className="relative z-10">
                <div className="flex items-start justify-between mb-4">
                  <div className={`p-3 rounded-lg bg-cyber-${kpi.color}/20`}>
                    <Icon className={`w-6 h-6 text-cyber-${kpi.color}`} />
                  </div>
                </div>
                <h3 className="text-cyber-muted text-sm font-medium mb-1">
                  {kpi.label}
                </h3>
                <p className="text-3xl font-mono font-bold text-white">
                  {kpi.value}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Assets Information */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="glass rounded-xl p-6 cyber-card"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-display font-bold text-white">
            Wallet Assets
          </h2>
        </div>

        {loading ? (
          <div className="flex justify-center py-8">
            <div className="spinner"></div>
          </div>
        ) : assets.length === 0 ? (
          <div className="text-center py-8 text-cyber-muted">
            No assets found in this wallet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-cyber-border">
                  <th className="text-left py-3 px-4 text-cyber-muted font-medium">Asset</th>
                  <th className="text-right py-3 px-4 text-cyber-muted font-medium">Balance</th>
                  <th className="text-right py-3 px-4 text-cyber-muted font-medium">Price (Est.)</th>
                  <th className="text-right py-3 px-4 text-cyber-muted font-medium">Value (Est.)</th>
                </tr>
              </thead>
              <tbody>
                {assets.map((asset, index) => (
                  <tr
                    key={asset.mint + index}
                    className="border-b border-cyber-border/50 hover:bg-cyber-card transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="flex flex-col">
                        <span className="font-mono text-white">{asset.symbol}</span>
                        <span className="text-xs text-cyber-muted truncate max-w-[150px]">{asset.mint}</span>
                      </div>
                    </td>
                    <td className="text-right py-3 px-4 font-mono text-white">
                      {asset.amount.toLocaleString()}
                    </td>
                    <td className="text-right py-3 px-4 font-mono text-cyber-muted">
                      ${asset.price.toLocaleString(undefined, { maximumFractionDigits: 6 })}
                    </td>
                    <td className="text-right py-3 px-4 font-mono font-bold text-white">
                      ${asset.value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default Dashboard;
