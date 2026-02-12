import { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface DailyPnL {
    date: string; // YYYY-MM-DD
    pnl: number;
    trades: number;
}

interface CalendarViewProps {
    dailyData: DailyPnL[];
}

const CalendarView = ({ dailyData }: CalendarViewProps) => {
    const [currentDate, setCurrentDate] = useState(new Date());

    const getDaysInMonth = (date: Date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const days = new Date(year, month + 1, 0).getDate();
        return Array.from({ length: days }, (_, i) => {
            const d = new Date(year, month, i + 1);
            return {
                day: i + 1,
                dateString: d.toISOString().split('T')[0],
                dateObj: d
            };
        });
    };

    const days = getDaysInMonth(currentDate);
    const startDayOffset = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();

    const prevMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    };

    const nextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    };

    const getDayData = (dateString: string) => {
        return dailyData.find(d => d.date === dateString);
    };

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass rounded-xl p-6 cyber-card"
        >
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-display font-medium text-white">Daily Performance</h3>
                <div className="flex items-center gap-4">
                    <button onClick={prevMonth} className="p-2 hover:bg-cyber-card rounded-full transition-colors">
                        <ChevronLeft className="w-5 h-5 text-cyber-primary" />
                    </button>
                    <span className="font-mono text-lg font-bold text-white">
                        {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                    </span>
                    <button onClick={nextMonth} className="p-2 hover:bg-cyber-card rounded-full transition-colors">
                        <ChevronRight className="w-5 h-5 text-cyber-primary" />
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-7 gap-2 mb-2">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                    <div key={day} className="text-center text-xs text-cyber-muted font-bold uppercase tracking-wider">
                        {day}
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-7 gap-2">
                {/* Empty cells for start offset */}
                {Array.from({ length: startDayOffset }).map((_, i) => (
                    <div key={`empty-${i}`} className="min-h-[80px] bg-cyber-card/30 rounded-lg"></div>
                ))}

                {days.map(({ day, dateString }) => {
                    const data = getDayData(dateString);
                    const pnl = data?.pnl || 0;
                    const trades = data?.trades || 0;

                    let bgColor = 'bg-cyber-card';
                    let textColor = 'text-cyber-muted';

                    if (trades > 0) {
                        if (pnl > 0) {
                            bgColor = 'bg-cyber-success/20 border border-cyber-success/30';
                            textColor = 'text-cyber-success';
                        } else if (pnl < 0) {
                            bgColor = 'bg-cyber-danger/20 border border-cyber-danger/30';
                            textColor = 'text-cyber-danger';
                        } else {
                            bgColor = 'bg-cyber-card border border-cyber-border';
                            textColor = 'text-white';
                        }
                    }

                    return (
                        <div
                            key={dateString}
                            className={`min-h-[80px] p-2 rounded-lg flex flex-col justify-between transition-all hover:brightness-110 ${bgColor}`}
                        >
                            <span className="text-xs text-cyber-muted">{day}</span>
                            {trades > 0 && (
                                <div className="flex flex-col items-end">
                                    <span className={`text-sm font-bold font-mono ${textColor}`}>
                                        {pnl > 0 ? '+' : ''}{pnl.toFixed(2)}
                                    </span>
                                    <span className="text-[10px] text-cyber-muted/80">
                                        {trades} trade{trades !== 1 ? 's' : ''}
                                    </span>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </motion.div>
    );
};

export default CalendarView;
