import { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import {
  LayoutDashboard,
  TrendingUp,
  BookOpen,
  Briefcase,
  Settings
} from 'lucide-react';
import { motion } from 'framer-motion';
import logo from '../assets/favicon.ico';

interface LayoutProps {
  children: ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  const location = useLocation();
  const { connected } = useWallet();

  const navItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/analytics', icon: TrendingUp, label: 'Analytics' },
    { path: '/journal', icon: BookOpen, label: 'Trade Journal' },
    { path: '/portfolio', icon: Briefcase, label: 'Portfolio' },
    { path: '/settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="min-h-screen bg-cyber-bg grid-bg relative overflow-hidden">
      {/* Animated background effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyber-primary opacity-10 rounded-full filter blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-cyber-accent opacity-10 rounded-full filter blur-3xl"></div>
      </div>

      <div className="relative z-10 flex">
        {/* Sidebar */}
        <motion.aside
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="w-64 min-h-screen bg-cyber-surface border-r border-cyber-border flex flex-col"
        >
          {/* Logo */}
          <div className="p-6 border-b border-cyber-border">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <img src={logo} alt="Deriverse" className="w-8 h-8" />
                <div className="absolute inset-0 blur-lg bg-cyber-primary opacity-50"></div>
              </div>
              <div>
                <h1 className="text-xl font-display font-bold text-white">
                  Deriverse
                </h1>
                <p className="text-xs text-cyber-muted">Analytics Pro</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`
                    flex items-center space-x-3 px-4 py-3 rounded-lg
                    transition-all duration-200 group
                    ${isActive
                      ? 'bg-cyber-primary text-cyber-bg shadow-neon-blue'
                      : 'text-cyber-muted hover:bg-cyber-card hover:text-white'
                    }
                  `}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'animate-pulse' : ''}`} />
                  <span className="font-medium">{item.label}</span>
                  {isActive && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute left-0 w-1 h-8 bg-cyber-accent rounded-r"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Wallet Connection */}
          <div className="p-4 border-t border-cyber-border">
            <WalletMultiButton className="!bg-cyber-card hover:!bg-cyber-primary !transition-all !w-full !rounded-lg" />
            {connected && (
              <div className="mt-3 p-3 bg-cyber-card rounded-lg">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-cyber-success rounded-full live-indicator"></div>
                  <span className="text-xs text-cyber-success">Connected</span>
                </div>
              </div>
            )}
          </div>
        </motion.aside>

        {/* Main Content */}
        <main className="flex-1 overflow-x-hidden">
          <div className="max-w-7xl mx-auto p-8">
            {children}
          </div>
        </main>
      </div>

      {/* Scan line effect */}
      <div className="scan-line absolute inset-0 pointer-events-none"></div>
    </div>
  );
};

export default Layout;