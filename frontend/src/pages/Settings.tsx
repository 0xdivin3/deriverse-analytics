import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Settings as SettingsIcon, Bell, Palette, Zap } from 'lucide-react';
import { useSettingsStore } from '../store/useSettingsStore';

const Settings = () => {
  const {
    notifications,
    setNotifications,
    theme,
    setTheme,
    alertThreshold,
    setAlertThreshold
  } = useSettingsStore();

  // Apply theme effect
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('dark', 'light', 'cyberpunk');
    root.classList.add(theme);
  }, [theme]);

  const handleExportData = () => {
    const data = [
      ['Date', 'Type', 'Amount', 'Asset'],
      ['2024-01-01', 'Buy', '1000', 'SOL'],
      ['2024-01-02', 'Sell', '1200', 'SOL'],
    ];

    const csvContent = "data:text/csv;charset=utf-8,"
      + data.map(e => e.join(",")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "trading_history.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleClearCache = () => {
    if (window.confirm('Are you sure you want to clear all data? This cannot be undone.')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <h1 className="text-4xl font-display font-bold text-white mb-2">
          Settings
        </h1>
        <p className="text-cyber-muted">Customize your trading dashboard experience</p>
      </motion.div>

      {/* Notifications */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="glass rounded-xl p-6 cyber-card"
      >
        <div className="flex items-center space-x-3 mb-4">
          <Bell className="w-6 h-6 text-cyber-primary" />
          <h2 className="text-2xl font-display font-bold text-white">
            Notifications
          </h2>
        </div>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-cyber-card rounded-lg">
            <div>
              <p className="text-white font-medium">Enable Notifications</p>
              <p className="text-cyber-muted text-sm">Receive alerts for important events</p>
            </div>
            <button
              onClick={() => setNotifications(!notifications)}
              className={`relative w-12 h-6 rounded-full transition-all ${notifications ? 'bg-cyber-success' : 'bg-cyber-border'
                }`}
            >
              <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${notifications ? 'transform translate-x-6' : ''
                }`}></div>
            </button>
          </div>

          <div className="p-4 bg-cyber-card rounded-lg">
            <label className="block text-white font-medium mb-2">
              Drawdown Alert Threshold
            </label>
            <input
              type="number"
              value={alertThreshold}
              onChange={(e) => setAlertThreshold(Number(e.target.value))}
              className="w-full p-2 glass rounded border border-cyber-border
                       focus:border-cyber-primary focus:outline-none text-white"
            />
            <p className="text-cyber-muted text-sm mt-1">
              Get notified when your P&L drops by this amount
            </p>
          </div>
        </div>
      </motion.div>

      {/* Appearance */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="glass rounded-xl p-6 cyber-card"
      >
        <div className="flex items-center space-x-3 mb-4">
          <Palette className="w-6 h-6 text-cyber-primary" />
          <h2 className="text-2xl font-display font-bold text-white">
            Appearance
          </h2>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {(['dark', 'light', 'cyberpunk'] as const).map((themeOption) => (
            <button
              key={themeOption}
              onClick={() => setTheme(themeOption)}
              className={`p-4 rounded-lg border transition-all ${theme === themeOption
                  ? 'border-cyber-primary bg-cyber-primary/20'
                  : 'border-cyber-border glass hover:border-cyber-primary/50'
                }`}
            >
              <div className="text-center">
                <div className={`w-12 h-12 mx-auto mb-2 rounded-full ${themeOption === 'dark' ? 'bg-cyber-bg' :
                    themeOption === 'light' ? 'bg-white' :
                      'bg-gradient-to-br from-cyber-primary to-cyber-accent'
                  }`}></div>
                <p className="text-white capitalize">{themeOption}</p>
              </div>
            </button>
          ))}
        </div>
      </motion.div>

      {/* Advanced */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="glass rounded-xl p-6 cyber-card"
      >
        <div className="flex items-center space-x-3 mb-4">
          <Zap className="w-6 h-6 text-cyber-primary" />
          <h2 className="text-2xl font-display font-bold text-white">
            Advanced
          </h2>
        </div>
        <div className="space-y-3">
          <button
            onClick={handleExportData}
            className="w-full p-4 bg-cyber-card rounded-lg text-left
                           hover:bg-cyber-surface transition-colors group"
          >
            <p className="text-white font-medium group-hover:text-cyber-primary transition-colors">
              Export Data
            </p>
            <p className="text-cyber-muted text-sm">Download your trading history as CSV</p>
          </button>
          <button
            onClick={handleClearCache}
            className="w-full p-4 bg-cyber-card rounded-lg text-left
                           hover:bg-cyber-surface transition-colors group"
          >
            <p className="text-white font-medium group-hover:text-cyber-primary transition-colors">
              Clear Cache
            </p>
            <p className="text-cyber-muted text-sm">Reset all locally stored data</p>
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default Settings;
