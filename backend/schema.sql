-- Deriverse Analytics Database Schema

CREATE TABLE IF NOT EXISTS trades (
  id SERIAL PRIMARY KEY,
  wallet_address VARCHAR(50) NOT NULL,
  signature VARCHAR(100) UNIQUE,
  symbol VARCHAR(20) NOT NULL,
  side VARCHAR(10) NOT NULL CHECK (side IN ('long', 'short')),
  entry_price DECIMAL(20, 8),
  exit_price DECIMAL(20, 8),
  size DECIMAL(20, 8) NOT NULL,
  pnl DECIMAL(20, 8) NOT NULL,
  timestamp TIMESTAMP NOT NULL DEFAULT NOW(),
  fees JSONB,
  trade_type VARCHAR(20) DEFAULT 'spot' CHECK (trade_type IN ('spot', 'perpetual', 'options')),
  notes TEXT,
  tags JSONB,
  emotion VARCHAR(20),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS annotations (
  id SERIAL PRIMARY KEY,
  trade_id INTEGER REFERENCES trades(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  type VARCHAR(20) DEFAULT 'text' CHECK (type IN ('text', 'voice', 'screenshot')),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS achievements (
  id SERIAL PRIMARY KEY,
  wallet_address VARCHAR(50) NOT NULL,
  achievement_type VARCHAR(50) NOT NULL,
  title VARCHAR(100) NOT NULL,
  description TEXT,
  earned_at TIMESTAMP DEFAULT NOW(),
  metadata JSONB
);

CREATE TABLE IF NOT EXISTS alerts (
  id SERIAL PRIMARY KEY,
  wallet_address VARCHAR(50) NOT NULL,
  alert_type VARCHAR(50) NOT NULL,
  threshold_value DECIMAL(20, 8),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  last_triggered TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_preferences (
  wallet_address VARCHAR(50) PRIMARY KEY,
  theme VARCHAR(20) DEFAULT 'dark',
  default_symbol VARCHAR(20),
  notifications_enabled BOOLEAN DEFAULT true,
  preferences JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_trades_wallet ON trades(wallet_address);
CREATE INDEX idx_trades_timestamp ON trades(timestamp);
CREATE INDEX idx_trades_symbol ON trades(symbol);
CREATE INDEX idx_trades_wallet_timestamp ON trades(wallet_address, timestamp);
CREATE INDEX idx_achievements_wallet ON achievements(wallet_address);
CREATE INDEX idx_alerts_wallet ON alerts(wallet_address);

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_trades_updated_at BEFORE UPDATE ON trades
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_preferences_updated_at BEFORE UPDATE ON user_preferences
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();