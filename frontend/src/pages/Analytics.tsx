import { useEffect, useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { motion } from 'framer-motion';
import { RefreshCw } from 'lucide-react';
import axios from 'axios';

// Components
import KPIGrid from '../components/analytics/KPIGrid';
import PerformanceCharts from '../components/analytics/PerformanceCharts';
import CalendarView from '../components/analytics/CalendarView';
import TradeHistoryTable from '../components/analytics/TradeHistoryTable';

const Analytics = () => {
  const { publicKey, connected } = useWallet();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [pnlHistory, setPnlHistory] = useState<any[]>([]);
  const [timeFilter, setTimeFilter] = useState('30d');
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    if (!publicKey) return;
    setLoading(true);
    setError(null);
    try {
      // Parallel fetch for better performance
      const [analyticsRes, historyRes] = await Promise.all([
        axios.get(`http://localhost:5000/api/analytics/${publicKey.toBase58()}?range=${timeFilter}`),
        axios.get(`http://localhost:5000/api/analytics/${publicKey.toBase58()}/pnl-history`)
      ]);

      setData(analyticsRes.data);
      setPnlHistory(historyRes.data);
    } catch (error) {
      console.error("Failed to fetch analytics:", error);
      if (!data) {
        setError("Unable to load analytics data. Please ensure the backend server is running.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (connected) {
      fetchData();
    }
  }, [connected, publicKey, timeFilter]);

  const handleUpdateNote = async (id: number, notes: string) => {
    try {
      await axios.put(`http://localhost:5000/api/trades/${id}`, { notes });
      fetchData();
    } catch (error) {
      console.error("Failed to update note:", error);
    }
  };

  if (!connected) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <h2 className="text-2xl font-display font-bold mb-4">
            Connect Wallet to View Analytics
          </h2>
          <p className="text-cyber-muted">
            Detailed performance insights await
          </p>
        </div>
      </div>
    );
  }

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="spinner"></div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <h2 className="text-2xl font-display font-bold mb-4 text-white">
            No Analytics Data
          </h2>
          <p className="text-cyber-muted mb-4">
            {error}
          </p>
          <button
            onClick={fetchData}
            className="px-6 py-3 bg-cyber-primary text-cyber-bg rounded-lg font-semibold
                       hover:bg-opacity-90 transition-all shadow-neon-blue"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const winLossData = [
    { name: 'Wins', value: data?.winningTrades || 0 },
    { name: 'Losses', value: data?.losingTrades || 0 }
  ];

  const hourlyData = data?.hourlyPerformance
    ? Object.entries(data.hourlyPerformance).map(([hour, d]: [string, any]) => ({
      hour: `${hour}:00`,
      pnl: d.pnl
    }))
    : [];

  // Derive daily data from history
  const dailyData = pnlHistory.reduce((acc: any[], curr: any) => {
    const date = curr.timestamp.split('T')[0];
    const existing = acc.find(d => d.date === date);
    if (existing) {
      existing.pnl += curr.pnl;
      existing.trades += 1;
    } else {
      acc.push({ date, pnl: curr.pnl, trades: 1 });
    }
    return acc;
  }, []);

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
            Analytics Dashboard
          </h1>
          <p className="text-cyber-muted">
            {timeFilter === 'All' ? 'All-time' : `Last ${timeFilter}`} performance metrics
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center space-x-2 glass rounded-lg p-1">
            {['7d', '30d', '90d', 'All'].map((period) => (
              <button
                key={period}
                onClick={() => setTimeFilter(period)}
                className={`px-4 py-2 rounded-md transition-all ${timeFilter === period
                  ? 'bg-cyber-primary text-cyber-bg'
                  : 'text-cyber-muted hover:text-white'
                  }`}
              >
                {period}
              </button>
            ))}
          </div>

          <button
            onClick={fetchData}
            disabled={loading}
            className="p-3 bg-cyber-primary/20 text-cyber-primary rounded-lg hover:bg-cyber-primary/30 transition-all"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </motion.div>

      {/* KPI Grid */}
      {data && <KPIGrid analytics={data} />}

      {/* Charts Section */}
      <PerformanceCharts
        pnlHistory={pnlHistory}
        winLossData={winLossData}
        hourlyData={hourlyData}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar View - 1 Col */}
        <div className="lg:col-span-1">
          <CalendarView dailyData={dailyData} />
        </div>

        {/* Trade History - 2 Cols */}
        <div className="lg:col-span-2">
          <TradeHistoryTable
            trades={[]} // In future: data.trades
            onUpdateNote={handleUpdateNote}
          />
        </div>
      </div>
    </div>
  );
};

export default Analytics;
