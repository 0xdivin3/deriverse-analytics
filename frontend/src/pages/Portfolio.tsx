import { useWallet } from '@solana/wallet-adapter-react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Briefcase, RefreshCw } from 'lucide-react';
import { useSolanaPortfolio } from '../hooks/useSolanaPortfolio';

const Portfolio = () => {
  const { connected } = useWallet();
  const { assets, loading, totalValue, refetch } = useSolanaPortfolio();

  // Filter out tiny dust for the chart to look nice
  const allocationData = assets
    .filter(a => a.value > 0.01)
    .map(pos => ({
      name: pos.symbol,
      value: pos.value,
      percentage: totalValue > 0 ? ((pos.value / totalValue) * 100).toFixed(1) : '0'
    }));

  const COLORS = ['#00d4ff', '#ffd60a', '#ff6b35', '#00ff88', '#7b2cbf', '#ff3366'];

  if (!connected) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <Briefcase className="w-16 h-16 mx-auto mb-4 text-cyber-primary" />
          <h2 className="text-2xl font-display font-bold mb-4">
            Connect Wallet to View Portfolio
          </h2>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <h1 className="text-4xl font-display font-bold text-white mb-2">
          Portfolio Overview
        </h1>
        <p className="text-cyber-muted">Track your current positions and allocation</p>
      </motion.div>

      {/* Total Value Card */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="glass rounded-xl p-8 cyber-card"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-cyber-muted text-sm mb-2">Total Portfolio Value (Est.)</p>
            <h2 className="text-5xl font-mono font-bold text-white mb-2">
              ${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h2>
            {/* PnL is hidden for now as we don't have historical data to compare against */}
            <div className="flex items-center space-x-2 text-cyber-muted text-sm">
              <span>* Values are estimated based on current prices</span>
            </div>
          </div>
          <button
            onClick={refetch}
            disabled={loading}
            className="p-4 bg-cyber-primary/20 rounded-full hover:bg-cyber-primary/30 transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-6 h-6 text-cyber-primary ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Positions */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="glass rounded-xl p-6 cyber-card"
        >
          <h2 className="text-2xl font-display font-bold text-white mb-6">
            Current Positions
          </h2>
          <div className="space-y-4 max-h-[400px] overflow-y-auto custom-scrollbar">
            {assets.length === 0 && !loading && (
              <div className="text-center text-cyber-muted py-8">No assets found</div>
            )}
            {assets.map((position) => (
              <div
                key={position.mint}
                className="p-4 bg-cyber-card rounded-lg hover:bg-cyber-surface transition-colors"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex flex-col">
                    <span className="font-mono text-lg text-white">{position.symbol}</span>
                    <span className="text-xs text-cyber-muted truncate max-w-[150px]">{position.mint}</span>
                  </div>
                  <span className="font-mono font-bold text-white">
                    ${position.value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-cyber-muted">
                    {position.amount.toLocaleString()} @ ${position.price.toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Allocation */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="glass rounded-xl p-6 cyber-card"
        >
          <h2 className="text-2xl font-display font-bold text-white mb-6">
            Asset Allocation
          </h2>
          <div className="h-[250px] w-full">
            {allocationData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={allocationData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percentage }: { name: string; percentage: any }) => `${name} ${percentage}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {allocationData.map((_entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1a1f3a', borderColor: '#252b47', color: '#fff' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-cyber-muted">
                No allocation data available
              </div>
            )}
          </div>

          <div className="mt-4 space-y-2 max-h-[150px] overflow-y-auto">
            {allocationData.map((item, index) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  ></div>
                  <span className="text-white truncate max-w-[100px]">{item.name}</span>
                </div>
                <span className="text-cyber-muted font-mono">{item.percentage}%</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Portfolio;
