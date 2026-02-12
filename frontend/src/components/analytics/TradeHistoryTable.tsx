import { useState } from 'react';
import { motion } from 'framer-motion';
import {
    ArrowUpRight,
    ArrowDownRight,
    Edit3,
    FileText,
    Filter
} from 'lucide-react';

interface Trade {
    id: number;
    symbol: string;
    side: 'long' | 'short';
    entry_price: number;
    exit_price: number;
    size: number;
    pnl: number;
    timestamp: string;
    fees: any;
    notes?: string;
}

interface TradeHistoryTableProps {
    trades: Trade[];
    onUpdateNote: (id: number, note: string) => void;
}

const TradeHistoryTable = ({ trades, onUpdateNote }: TradeHistoryTableProps) => {
    const [editingId, setEditingId] = useState<number | null>(null);
    const [noteText, setNoteText] = useState('');

    const handleEditClick = (trade: Trade) => {
        setEditingId(trade.id);
        setNoteText(trade.notes || '');
    };

    const handleSaveNote = () => {
        if (editingId !== null) {
            onUpdateNote(editingId, noteText);
            setEditingId(null);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass rounded-xl p-6 cyber-card overflow-hidden"
        >
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-display font-medium text-white">Trade History</h3>
                <button className="flex items-center gap-2 text-sm text-cyber-primary hover:text-cyber-accent transition-colors">
                    <Filter className="w-4 h-4" />
                    <span>Filter</span>
                </button>
            </div>

            <div className="overflow-x-auto custom-scrollbar">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-cyber-border text-cyber-muted text-sm uppercase tracking-wider">
                            <th className="p-4 font-medium">Date</th>
                            <th className="p-4 font-medium">Symbol</th>
                            <th className="p-4 font-medium">Side</th>
                            <th className="p-4 font-medium text-right">Size</th>
                            <th className="p-4 font-medium text-right">Entry</th>
                            <th className="p-4 font-medium text-right">Exit</th>
                            <th className="p-4 font-medium text-right">PnL</th>
                            <th className="p-4 font-medium text-center">Notes</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-cyber-border/50 text-sm">
                        {trades.map((trade) => (
                            <tr key={trade.id} className="hover:bg-cyber-card/50 transition-colors group">
                                <td className="p-4 text-cyber-muted font-mono">
                                    {new Date(trade.timestamp).toLocaleString()}
                                </td>
                                <td className="p-4 font-bold text-white">{trade.symbol}</td>
                                <td className="p-4">
                                    <span className={`flex items-center gap-1 font-bold ${trade.side === 'long' ? 'text-cyber-success' : 'text-cyber-danger'
                                        }`}>
                                        {trade.side === 'long' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                                        {trade.side.toUpperCase()}
                                    </span>
                                </td>
                                <td className="p-4 text-right font-mono text-white">{Number(trade.size).toFixed(4)}</td>
                                <td className="p-4 text-right font-mono text-cyber-muted">${Number(trade.entry_price).toFixed(4)}</td>
                                <td className="p-4 text-right font-mono text-cyber-muted">${Number(trade.exit_price).toFixed(4)}</td>
                                <td className={`p-4 text-right font-mono font-bold ${trade.pnl >= 0 ? 'text-cyber-success' : 'text-cyber-danger'
                                    }`}>
                                    {trade.pnl >= 0 ? '+' : ''}{Number(trade.pnl).toFixed(2)}
                                </td>
                                <td className="p-4">
                                    {editingId === trade.id ? (
                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                value={noteText}
                                                onChange={(e) => setNoteText(e.target.value)}
                                                className="bg-cyber-bg border border-cyber-border rounded px-2 py-1 text-white focus:outline-none focus:border-cyber-primary"
                                                autoFocus
                                            />
                                            <button
                                                onClick={handleSaveNote}
                                                className="text-xs bg-cyber-primary text-black px-2 py-1 rounded font-bold hover:bg-cyber-accent"
                                            >
                                                Save
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="flex items-center justify-center gap-2 group-hover:visible">
                                            {trade.notes ? (
                                                <span
                                                    title={trade.notes}
                                                    className="flex items-center gap-1 text-cyber-text-main max-w-[100px] truncate cursor-pointer hover:text-cyber-primary"
                                                    onClick={() => handleEditClick(trade)}
                                                >
                                                    <FileText className="w-3 h-3" />
                                                    {trade.notes}
                                                </span>
                                            ) : (
                                                <button
                                                    onClick={() => handleEditClick(trade)}
                                                    className="opacity-0 group-hover:opacity-100 text-cyber-muted hover:text-cyber-primary transition-all"
                                                >
                                                    <Edit3 className="w-4 h-4" />
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </motion.div>
    );
};

export default TradeHistoryTable;
