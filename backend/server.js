const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const { Connection, PublicKey } = require('@solana/web3.js');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// PostgreSQL connection (works with local PostgreSQL or Supabase)
const pool = new Pool(
  process.env.DATABASE_URL
    ? {
        connectionString: process.env.DATABASE_URL,
        ssl: {
          rejectUnauthorized: false, // Required for Supabase
        },
      }
    : {
        user: process.env.DB_USER || 'postgres',
        host: process.env.DB_HOST || 'localhost',
        database: process.env.DB_NAME || 'deriverse_analytics',
        password: process.env.DB_PASSWORD || 'password',
        port: process.env.DB_PORT || 5432,
      }
);

// Solana connection (Mainnet)
const solanaConnection = new Connection(
  process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com',
  'confirmed'
);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Deriverse Analytics API is running' });
});

// ============================================
// SOLANA DATA FETCHING
// ============================================

// Fetch wallet transactions and parse trading data
app.post('/api/solana/sync-wallet', async (req, res) => {
  try {
    const { walletAddress } = req.body;
    
    if (!walletAddress) {
      return res.status(400).json({ error: 'Wallet address is required' });
    }

    const publicKey = new PublicKey(walletAddress);
    
    // Fetch transaction signatures (limit to last 1000 for demo)
    const signatures = await solanaConnection.getSignaturesForAddress(
      publicKey,
      { limit: 1000 }
    );

    console.log(`Found ${signatures.length} transactions for wallet`);

    // Parse transactions for trading activity
    const trades = [];
    
    for (const sigInfo of signatures.slice(0, 100)) { // Process first 100 for speed
      try {
        const tx = await solanaConnection.getParsedTransaction(
          sigInfo.signature,
          { maxSupportedTransactionVersion: 0 }
        );

        if (tx && tx.meta) {
          // Parse trading data from transaction
          const parsedTrade = parseTradeFromTransaction(tx, walletAddress);
          if (parsedTrade) {
            trades.push(parsedTrade);
          }
        }
      } catch (err) {
        console.error(`Error parsing tx ${sigInfo.signature}:`, err.message);
      }
    }

    // Store trades in database
    for (const trade of trades) {
      await pool.query(
        `INSERT INTO trades (
          wallet_address, signature, symbol, side, entry_price, exit_price,
          size, pnl, timestamp, fees, trade_type
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        ON CONFLICT (signature) DO NOTHING`,
        [
          walletAddress,
          trade.signature,
          trade.symbol,
          trade.side,
          trade.entryPrice,
          trade.exitPrice,
          trade.size,
          trade.pnl,
          trade.timestamp,
          JSON.stringify(trade.fees),
          trade.tradeType
        ]
      );
    }

    res.json({
      success: true,
      tradesFound: trades.length,
      totalTransactions: signatures.length
    });

  } catch (error) {
    console.error('Error syncing wallet:', error);
    res.status(500).json({ error: error.message });
  }
});

// Helper function to parse trade data from Solana transaction
function parseTradeFromTransaction(tx, walletAddress) {
  try {
    if (!tx.meta || !tx.blockTime) return null;

    const instructions = tx.transaction.message.instructions;
    const preBalances = tx.meta.preTokenBalances || [];
    const postBalances = tx.meta.postTokenBalances || [];

    // Detect if this is a trading transaction
    // This is simplified - in production you'd parse Deriverse program instructions
    const fee = tx.meta.fee / 1e9; // Convert lamports to SOL
    
    // Calculate PnL from balance changes
    let pnl = 0;
    let symbol = 'SOL';
    
    if (preBalances.length > 0 && postBalances.length > 0) {
      const preBalance = preBalances[0]?.uiTokenAmount?.uiAmount || 0;
      const postBalance = postBalances[0]?.uiTokenAmount?.uiAmount || 0;
      pnl = postBalance - preBalance;
      symbol = preBalances[0]?.mint ? 'TOKEN' : 'SOL';
    }

    // Determine trade side based on balance change
    const side = pnl > 0 ? 'long' : 'short';
    
    return {
      signature: tx.transaction.signatures[0],
      symbol,
      side,
      entryPrice: 0, // Would need to parse from program data
      exitPrice: 0,
      size: Math.abs(pnl),
      pnl,
      timestamp: new Date(tx.blockTime * 1000),
      fees: {
        network: fee,
        platform: 0,
        total: fee
      },
      tradeType: 'spot' // Default, would parse from program
    };
  } catch (error) {
    return null;
  }
}

// ============================================
// TRADES API
// ============================================

// Get all trades for a wallet
app.get('/api/trades/:walletAddress', async (req, res) => {
  try {
    const { walletAddress } = req.params;
    const { startDate, endDate, symbol, side } = req.query;

    let query = 'SELECT * FROM trades WHERE wallet_address = $1';
    const params = [walletAddress];
    let paramIndex = 2;

    if (startDate) {
      query += ` AND timestamp >= $${paramIndex}`;
      params.push(new Date(startDate));
      paramIndex++;
    }

    if (endDate) {
      query += ` AND timestamp <= $${paramIndex}`;
      params.push(new Date(endDate));
      paramIndex++;
    }

    if (symbol) {
      query += ` AND symbol = $${paramIndex}`;
      params.push(symbol);
      paramIndex++;
    }

    if (side) {
      query += ` AND side = $${paramIndex}`;
      params.push(side);
      paramIndex++;
    }

    query += ' ORDER BY timestamp DESC';

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching trades:', error);
    res.status(500).json({ error: error.message });
  }
});

// Create manual trade entry
app.post('/api/trades', async (req, res) => {
  try {
    const {
      walletAddress,
      symbol,
      side,
      entryPrice,
      exitPrice,
      size,
      timestamp,
      tradeType,
      notes
    } = req.body;

    const pnl = side === 'long' 
      ? (exitPrice - entryPrice) * size
      : (entryPrice - exitPrice) * size;

    const fees = {
      network: size * 0.0001, // 0.01% example
      platform: size * 0.0005, // 0.05% example
      total: size * 0.0006
    };

    const result = await pool.query(
      `INSERT INTO trades (
        wallet_address, symbol, side, entry_price, exit_price,
        size, pnl, timestamp, fees, trade_type, notes
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING *`,
      [
        walletAddress,
        symbol,
        side,
        entryPrice,
        exitPrice,
        size,
        pnl,
        timestamp || new Date(),
        JSON.stringify(fees),
        tradeType,
        notes
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating trade:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update trade (add notes, tags, etc.)
app.put('/api/trades/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { notes, tags, emotion } = req.body;

    const result = await pool.query(
      `UPDATE trades 
       SET notes = COALESCE($1, notes),
           tags = COALESCE($2, tags),
           emotion = COALESCE($3, emotion),
           updated_at = NOW()
       WHERE id = $4
       RETURNING *`,
      [notes, tags ? JSON.stringify(tags) : null, emotion, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Trade not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating trade:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete trade
app.delete('/api/trades/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM trades WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Trade not found' });
    }

    res.json({ success: true, deleted: result.rows[0] });
  } catch (error) {
    console.error('Error deleting trade:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================
// ANALYTICS API
// ============================================

// Get comprehensive analytics
app.get('/api/analytics/:walletAddress', async (req, res) => {
  try {
    const { walletAddress } = req.params;
    const { startDate, endDate } = req.query;

    let query = 'SELECT * FROM trades WHERE wallet_address = $1';
    const params = [walletAddress];

    if (startDate && endDate) {
      query += ' AND timestamp BETWEEN $2 AND $3';
      params.push(new Date(startDate), new Date(endDate));
    }

    const result = await pool.query(query, params);
    const trades = result.rows;

    if (trades.length === 0) {
      return res.json({
        totalPnL: 0,
        winRate: 0,
        totalTrades: 0,
        // ... other zero metrics
      });
    }

    // Calculate all metrics
    const analytics = calculateAnalytics(trades);
    res.json(analytics);

  } catch (error) {
    console.error('Error calculating analytics:', error);
    res.status(500).json({ error: error.message });
  }
});

function calculateAnalytics(trades) {
  const totalTrades = trades.length;
  const winningTrades = trades.filter(t => t.pnl > 0);
  const losingTrades = trades.filter(t => t.pnl < 0);
  
  const totalPnL = trades.reduce((sum, t) => sum + parseFloat(t.pnl), 0);
  const totalVolume = trades.reduce((sum, t) => sum + parseFloat(t.size), 0);
  const totalFees = trades.reduce((sum, t) => {
    const fees = typeof t.fees === 'string' ? JSON.parse(t.fees) : t.fees;
    return sum + (fees.total || 0);
  }, 0);

  const winRate = totalTrades > 0 ? (winningTrades.length / totalTrades) * 100 : 0;
  
  const longTrades = trades.filter(t => t.side === 'long');
  const shortTrades = trades.filter(t => t.side === 'short');
  const longShortRatio = shortTrades.length > 0 
    ? longTrades.length / shortTrades.length 
    : longTrades.length;

  const largestWin = winningTrades.length > 0
    ? Math.max(...winningTrades.map(t => parseFloat(t.pnl)))
    : 0;
  
  const largestLoss = losingTrades.length > 0
    ? Math.min(...losingTrades.map(t => parseFloat(t.pnl)))
    : 0;

  const avgWin = winningTrades.length > 0
    ? winningTrades.reduce((sum, t) => sum + parseFloat(t.pnl), 0) / winningTrades.length
    : 0;

  const avgLoss = losingTrades.length > 0
    ? losingTrades.reduce((sum, t) => sum + parseFloat(t.pnl), 0) / losingTrades.length
    : 0;

  // Calculate average trade duration
  const tradesWithDuration = trades.filter(t => t.entry_time && t.exit_time);
  const avgDuration = tradesWithDuration.length > 0
    ? tradesWithDuration.reduce((sum, t) => {
        const duration = new Date(t.exit_time) - new Date(t.entry_time);
        return sum + duration;
      }, 0) / tradesWithDuration.length / 1000 / 60 // Convert to minutes
    : 0;

  // Calculate drawdown
  let runningPnL = 0;
  let peak = 0;
  let maxDrawdown = 0;

  trades.forEach(trade => {
    runningPnL += parseFloat(trade.pnl);
    if (runningPnL > peak) peak = runningPnL;
    const drawdown = peak - runningPnL;
    if (drawdown > maxDrawdown) maxDrawdown = drawdown;
  });

  // Symbol-specific stats
  const symbolStats = {};
  trades.forEach(trade => {
    if (!symbolStats[trade.symbol]) {
      symbolStats[trade.symbol] = {
        trades: 0,
        pnl: 0,
        volume: 0,
        wins: 0,
        losses: 0
      };
    }
    symbolStats[trade.symbol].trades++;
    symbolStats[trade.symbol].pnl += parseFloat(trade.pnl);
    symbolStats[trade.symbol].volume += parseFloat(trade.size);
    if (trade.pnl > 0) symbolStats[trade.symbol].wins++;
    else if (trade.pnl < 0) symbolStats[trade.symbol].losses++;
  });

  // Time-based performance
  const hourlyPerformance = {};
  trades.forEach(trade => {
    const hour = new Date(trade.timestamp).getHours();
    if (!hourlyPerformance[hour]) {
      hourlyPerformance[hour] = { trades: 0, pnl: 0 };
    }
    hourlyPerformance[hour].trades++;
    hourlyPerformance[hour].pnl += parseFloat(trade.pnl);
  });

  return {
    totalPnL,
    totalVolume,
    totalFees,
    totalTrades,
    winRate,
    winningTrades: winningTrades.length,
    losingTrades: losingTrades.length,
    longShortRatio,
    largestWin,
    largestLoss,
    avgWin,
    avgLoss,
    avgDuration,
    maxDrawdown,
    profitFactor: Math.abs(avgLoss) > 0 ? avgWin / Math.abs(avgLoss) : 0,
    symbolStats,
    hourlyPerformance
  };
}

// Get PnL history for charts
app.get('/api/analytics/:walletAddress/pnl-history', async (req, res) => {
  try {
    const { walletAddress } = req.params;
    
    const result = await pool.query(
      `SELECT timestamp, pnl, symbol 
       FROM trades 
       WHERE wallet_address = $1 
       ORDER BY timestamp ASC`,
      [walletAddress]
    );

    let cumulativePnL = 0;
    const history = result.rows.map(trade => {
      cumulativePnL += parseFloat(trade.pnl);
      return {
        timestamp: trade.timestamp,
        pnl: parseFloat(trade.pnl),
        cumulativePnL,
        symbol: trade.symbol
      };
    });

    res.json(history);
  } catch (error) {
    console.error('Error fetching PnL history:', error);
    res.status(500).json({ error: error.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Deriverse Analytics API running on port ${PORT}`);
});

module.exports = app;