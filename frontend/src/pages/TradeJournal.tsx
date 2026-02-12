import { useEffect, useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Search,
  Filter,
  Brain,
  Frown,
  Smile,
  Meh
} from 'lucide-react';
import axios from 'axios';

interface Trade {
  id: number;
  symbol: string;
  side: string;
  entry_price: number;
  exit_price: number;
  size: number;
  pnl: number;
  timestamp: string;
  notes?: string;
  tags?: string[];
  emotion?: string;
}

const TradeJournal = () => {
  const { publicKey, connected } = useWallet();
  const [trades, setTrades] = useState<Trade[]>([]);
  const [filteredTrades, setFilteredTrades] = useState<Trade[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null);
  const [notes, setNotes] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [emotion, setEmotion] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (connected && publicKey) {
      fetchTrades();
    }
  }, [connected, publicKey]);

  useEffect(() => {
    if (searchTerm) {
      const filtered = trades.filter(trade =>
        trade.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
        trade.notes?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredTrades(filtered);
    } else {
      setFilteredTrades(trades);
    }
  }, [searchTerm, trades]);

  const fetchTrades = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `http://localhost:5000/api/trades/${publicKey?.toBase58()}`
      );
      setTrades(response.data);
      setFilteredTrades(response.data);
    } catch (error) {
      console.error('Error fetching trades:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateTrade = async () => {
    if (!selectedTrade) return;

    try {
      await axios.put(
        `http://localhost:5000/api/trades/${selectedTrade.id}`,
        {
          notes,
          tags,
          emotion
        }
      );
      await fetchTrades();
      setSelectedTrade(null);
      setNotes('');
      setTags([]);
      setEmotion('');
    } catch (error) {
      console.error('Error updating trade:', error);
    }
  };

  const emotions = [
    { value: 'confident', icon: Smile, label: 'Confident', color: 'success' },
    { value: 'neutral', icon: Meh, label: 'Neutral', color: 'primary' },
    { value: 'fearful', icon: Frown, label: 'Fearful', color: 'warning' },
    { value: 'fomo', icon: Brain, label: 'FOMO', color: 'danger' },
  ];

  if (!connected) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <BookOpen className="w-16 h-16 mx-auto mb-4 text-cyber-primary" />
          <h2 className="text-2xl font-display font-bold mb-4">
            Connect Wallet to Access Trade Journal
          </h2>
          <p className="text-cyber-muted">
            Track your thoughts, emotions, and strategies
          </p>
        </div>
      </div>
    );
  }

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
            Trade Journal
          </h1>
          <p className="text-cyber-muted">
            Document your trading journey with notes and insights
          </p>
        </div>
      </motion.div>

      {/* Search and Filter */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="flex space-x-4"
      >
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-cyber-muted" />
          <input
            type="text"
            placeholder="Search trades, symbols, or notes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 glass rounded-lg border border-cyber-border
                     focus:border-cyber-primary focus:outline-none text-white
                     placeholder-cyber-muted transition-all"
          />
        </div>
        <button className="px-6 py-3 glass rounded-lg border border-cyber-border
                         hover:border-cyber-primary transition-all flex items-center space-x-2">
          <Filter className="w-5 h-5" />
          <span>Filter</span>
        </button>
      </motion.div>

      {/* Trade List */}
      <div className="grid grid-cols-1 gap-4">
        {loading ? (
          <div className="flex justify-center p-8">
            <div className="spinner"></div>
          </div>
        ) : filteredTrades.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-16 text-center"
          >
            <BookOpen className="w-16 h-16 text-cyber-primary/40 mb-4" />
            <h3 className="text-xl font-display font-bold text-white mb-2">
              No Trades Yet
            </h3>
            <p className="text-cyber-muted max-w-md">
              {searchTerm
                ? 'No trades match your search. Try a different keyword.'
                : 'No trades detected yet. Trades are automatically tracked from your on-chain activity. Once detected, you can add notes, emotions, and tags to journal your journey.'}
            </p>
          </motion.div>
        ) : (
          <AnimatePresence>
            {filteredTrades.map((trade, index) => (
              <motion.div
                key={trade.id}
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 20, opacity: 0 }}
                transition={{ delay: index * 0.05 }}
                className="glass rounded-xl p-6 cyber-card cursor-pointer hover:scale-[1.01] transition-transform"
                onClick={() => {
                  setSelectedTrade(trade);
                  setNotes(trade.notes || '');
                  setTags(trade.tags || []);
                  setEmotion(trade.emotion || '');
                }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <span className="px-3 py-1 bg-cyber-primary/20 text-cyber-primary rounded-full text-sm font-mono">
                        {trade.symbol}
                      </span>
                      <span className={`px-3 py-1 rounded-full text-sm font-mono ${trade.side === 'long'
                        ? 'bg-cyber-success/20 text-cyber-success'
                        : 'bg-cyber-danger/20 text-cyber-danger'
                        }`}>
                        {trade.side.toUpperCase()}
                      </span>
                      {trade.emotion && (
                        <span className="px-3 py-1 bg-cyber-card rounded-full text-xs text-cyber-muted">
                          {trade.emotion}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-4 gap-4 mb-3">
                      <div>
                        <p className="text-cyber-muted text-xs mb-1">Entry</p>
                        <p className="font-mono text-white">${trade.entry_price.toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-cyber-muted text-xs mb-1">Exit</p>
                        <p className="font-mono text-white">${trade.exit_price.toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-cyber-muted text-xs mb-1">Size</p>
                        <p className="font-mono text-white">{trade.size}</p>
                      </div>
                      <div>
                        <p className="text-cyber-muted text-xs mb-1">P&L</p>
                        <p className={`font-mono font-bold ${trade.pnl > 0 ? 'text-cyber-success' : 'text-cyber-danger'
                          }`}>
                          {trade.pnl > 0 ? '+' : ''}${trade.pnl.toFixed(2)}
                        </p>
                      </div>
                    </div>

                    {trade.notes && (
                      <p className="text-cyber-muted text-sm italic mb-2">
                        "{trade.notes.slice(0, 100)}{trade.notes.length > 100 ? '...' : ''}"
                      </p>
                    )}

                    {trade.tags && trade.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {trade.tags.map((tag, i) => (
                          <span
                            key={i}
                            className="px-2 py-1 bg-cyber-accent/20 text-cyber-accent rounded text-xs"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="text-right">
                    <p className="text-cyber-muted text-xs mb-1">
                      {new Date(trade.timestamp).toLocaleDateString()}
                    </p>
                    <p className="text-cyber-muted text-xs">
                      {new Date(trade.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* Edit Modal */}
      <AnimatePresence>
        {selectedTrade && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedTrade(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e: React.MouseEvent) => e.stopPropagation()}
              className="glass rounded-xl p-6 max-w-2xl w-full border border-cyber-primary/50"
            >
              <h2 className="text-2xl font-display font-bold mb-6">
                Edit Trade Journal Entry
              </h2>

              {/* Trade Summary */}
              <div className="mb-6 p-4 bg-cyber-card rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-cyber-primary font-mono text-lg">
                      {selectedTrade.symbol}
                    </span>
                    <span className="ml-3 text-cyber-muted">
                      {selectedTrade.side.toUpperCase()}
                    </span>
                  </div>
                  <div className={`text-xl font-mono font-bold ${selectedTrade.pnl > 0 ? 'text-cyber-success' : 'text-cyber-danger'
                    }`}>
                    {selectedTrade.pnl > 0 ? '+' : ''}${selectedTrade.pnl.toFixed(2)}
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-cyber-muted mb-2">
                  Trade Notes
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={4}
                  className="w-full p-3 glass rounded-lg border border-cyber-border
                           focus:border-cyber-primary focus:outline-none text-white
                           placeholder-cyber-muted resize-none"
                  placeholder="What was your reasoning? How did you feel? What did you learn?"
                />
              </div>

              {/* Emotion Tracker */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-cyber-muted mb-3">
                  Emotional State
                </label>
                <div className="grid grid-cols-4 gap-3">
                  {emotions.map((emo) => {
                    const Icon = emo.icon;
                    return (
                      <button
                        key={emo.value}
                        onClick={() => setEmotion(emo.value)}
                        className={`p-3 rounded-lg border transition-all ${emotion === emo.value
                          ? 'border-cyber-primary bg-cyber-primary/20'
                          : 'border-cyber-border glass hover:border-cyber-primary/50'
                          }`}
                      >
                        <Icon className={`w-6 h-6 mx-auto mb-1 ${emotion === emo.value ? 'text-cyber-primary' : 'text-cyber-muted'
                          }`} />
                        <p className={`text-xs ${emotion === emo.value ? 'text-white' : 'text-cyber-muted'
                          }`}>
                          {emo.label}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Tags */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-cyber-muted mb-2">
                  Tags
                </label>
                <input
                  type="text"
                  placeholder="Enter tags separated by commas (e.g., breakout, reversal)"
                  value={tags.join(', ')}
                  onChange={(e) => setTags(e.target.value.split(',').map(t => t.trim()))}
                  className="w-full p-3 glass rounded-lg border border-cyber-border
                           focus:border-cyber-primary focus:outline-none text-white
                           placeholder-cyber-muted"
                />
              </div>

              {/* Actions */}
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setSelectedTrade(null)}
                  className="px-6 py-2 glass rounded-lg border border-cyber-border
                           hover:border-cyber-muted transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={updateTrade}
                  className="px-6 py-2 bg-cyber-primary text-cyber-bg rounded-lg
                           font-semibold hover:bg-opacity-90 transition-all shadow-neon-blue"
                >
                  Save Entry
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TradeJournal;