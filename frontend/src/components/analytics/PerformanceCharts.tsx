import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    BarChart,
    Bar
} from 'recharts';
import { motion } from 'framer-motion';

interface PerformanceChartsProps {
    pnlHistory: any[];
    winLossData: any[];
    hourlyData: any[];
}

const PerformanceCharts = ({ pnlHistory, winLossData, hourlyData }: PerformanceChartsProps) => {
    const COLORS = {
        win: '#00ff88',
        loss: '#ff3366',
        primary: '#00d4ff',
        accent: '#ffd60a'
    };

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main PnL Chart - Spans 2 cols */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="lg:col-span-2 glass rounded-xl p-6 cyber-card"
                >
                    <h3 className="text-lg font-display font-medium text-white mb-6">Cumulative P&L</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <AreaChart data={pnlHistory}>
                            <defs>
                                <linearGradient id="pnlGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.3} />
                                    <stop offset="95%" stopColor={COLORS.primary} stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#252b47" />
                            <XAxis
                                dataKey="timestamp"
                                stroke="#7c8db5"
                                tickFormatter={(val) => new Date(val).toLocaleDateString()}
                                minTickGap={30}
                            />
                            <YAxis stroke="#7c8db5" unit="$" />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#131829', borderColor: '#252b47', color: '#fff' }}
                                formatter={(val: number) => [`$${val.toFixed(2)}`, 'PnL']}
                                labelFormatter={(label) => new Date(label).toLocaleString()}
                            />
                            <Area
                                type="monotone"
                                dataKey="cumulativePnL"
                                stroke={COLORS.primary}
                                fill="url(#pnlGradient)"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </motion.div>

                {/* Win/Loss Donut */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="glass rounded-xl p-6 cyber-card"
                >
                    <h3 className="text-lg font-display font-medium text-white mb-6">Win / Loss Distribution</h3>
                    <div className="h-[250px] relative">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={winLossData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {winLossData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.name === 'Wins' ? COLORS.win : COLORS.loss} />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={{ backgroundColor: '#131829', borderColor: '#252b47', color: '#fff' }} />
                            </PieChart>
                        </ResponsiveContainer>
                        {/* Center Text */}
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <div className="text-center">
                                <span className="block text-2xl font-bold text-white">
                                    {winLossData.reduce((acc, curr) => acc + curr.value, 0)}
                                </span>
                                <span className="text-xs text-cyber-muted">Total Trades</span>
                            </div>
                        </div>
                    </div>
                    <div className="flex justify-center gap-4 mt-2">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-cyber-success"></div>
                            <span className="text-sm text-cyber-muted">Wins</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-cyber-danger"></div>
                            <span className="text-sm text-cyber-muted">Losses</span>
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Hourly Performance Bar Chart */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="glass rounded-xl p-6 cyber-card"
            >
                <h3 className="text-lg font-display font-medium text-white mb-6">Performance by Hour</h3>
                <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={hourlyData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#252b47" />
                        <XAxis dataKey="hour" stroke="#7c8db5" />
                        <YAxis stroke="#7c8db5" />
                        <Tooltip
                            cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                            contentStyle={{ backgroundColor: '#131829', borderColor: '#252b47', color: '#fff' }}
                        />
                        <Bar dataKey="pnl" fill={COLORS.accent} radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </motion.div>
        </div>
    );
};

export default PerformanceCharts;
