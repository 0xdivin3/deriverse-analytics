import { motion } from 'framer-motion';
import {
    DollarSign,
    Target,
    TrendingUp,
    TrendingDown,
    Activity,
    Award,
    Scale
} from 'lucide-react';

interface KPIGridProps {
    analytics: {
        totalPnL: number;
        winRate: number;
        profitFactor: number;
        avgWin: number;
        avgLoss: number;
        totalTrades: number;
        winningTrades: number;
        losingTrades: number;
        riskRewardRatio?: number; // Optional if not yet calculated backend-side
    };
}

const KPIGrid = ({ analytics }: KPIGridProps) => {
    const kpis = [
        {
            label: 'Total P&L',
            value: `$${analytics.totalPnL.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            icon: DollarSign,
            color: analytics.totalPnL >= 0 ? 'success' : 'danger',
            subtext: `${analytics.winningTrades + analytics.losingTrades} trades`
        },
        {
            label: 'Win Rate',
            value: `${analytics.winRate.toFixed(1)}%`,
            icon: Target,
            color: analytics.winRate >= 50 ? 'success' : 'warning',
            subtext: `${analytics.winningTrades}W / ${analytics.losingTrades}L`
        },
        {
            label: 'Profit Factor',
            value: analytics.profitFactor.toFixed(2),
            icon: Scale,
            color: analytics.profitFactor >= 1.5 ? 'success' : analytics.profitFactor >= 1 ? 'warning' : 'danger',
            subtext: 'Gross Profit / Gross Loss'
        },
        {
            label: 'Avg Win / Loss',
            value: `$${analytics.avgWin.toFixed(0)} / $${Math.abs(analytics.avgLoss).toFixed(0)}`,
            icon: Activity,
            color: 'primary',
            subtext: `Risk/Reward: 1:${(Math.abs(analytics.avgWin) / (Math.abs(analytics.avgLoss) || 1)).toFixed(2)}`
        }
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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
                        {/* Ambient Glow */}
                        <div className={`absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-300 bg-cyber-${kpi.color}`}></div>

                        <div className="relative z-10">
                            <div className="flex items-start justify-between mb-4">
                                <div className={`p-3 rounded-lg bg-cyber-${kpi.color}/20`}>
                                    <Icon className={`w-6 h-6 text-cyber-${kpi.color}`} />
                                </div>
                                {/* Visual Indicator Icon based on color/status */}
                                {kpi.color === 'success' && <TrendingUp className="w-4 h-4 text-cyber-success" />}
                                {kpi.color === 'danger' && <TrendingDown className="w-4 h-4 text-cyber-danger" />}
                            </div>

                            <h3 className="text-cyber-muted text-sm font-medium mb-1">
                                {kpi.label}
                            </h3>
                            <p className={`text-2xl font-mono font-bold ${kpi.color === 'success' ? 'text-cyber-success' :
                                    kpi.color === 'danger' ? 'text-cyber-danger' :
                                        'text-white'
                                }`}>
                                {kpi.value}
                            </p>
                            <p className="text-xs text-cyber-muted mt-2">
                                {kpi.subtext}
                            </p>
                        </div>
                    </motion.div>
                );
            })}
        </div>
    );
};

export default KPIGrid;
