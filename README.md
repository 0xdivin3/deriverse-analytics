# Deriverse Analytics

**Elite trading analytics dashboard for Solana traders.** Track your on-chain trading performance with real-time portfolio insights, detailed P&L analytics, and a powerful trade journal — all connected to your Solana wallet.

---

## Screenshots

### Dashboard
![Dashboard Overview](screenshots/dashboard1.png)
![Dashboard Assets](screenshots/dashboard2.png)

### Analytics
![Analytics KPIs & P&L Chart](screenshots/analytics.png)
![Analytics Charts](screenshots/analytics2.png)
![Analytics Calendar & History](screenshots/analytics3.png)

### Trade Journal
![Trade Journal](screenshots/journal1.png)
![Trade Journal Detail](screenshots/journal2.png)

### Portfolio
![Portfolio Overview](screenshots/portfolio1.png)
![Portfolio Allocation](screenshots/portfolio2.png)

### Settings
![Settings](screenshots/settings.png)

---

## Features

### 📊 Dashboard
- Real-time portfolio value from connected Solana wallet
- SOL balance and SPL token holdings with estimated USD values
- Active positions overview

### 📈 Analytics
- **KPI Cards** — Total P&L, Win Rate, Profit Factor, Avg Win/Loss, Risk/Reward ratio
- **Cumulative P&L Chart** — Interactive area chart showing equity curve over time
- **Win/Loss Distribution** — Donut chart breakdown of winning vs losing trades
- **Performance by Hour** — Bar chart showing best/worst trading hours
- **Calendar View** — Heatmap of daily P&L with trade count per day
- **Trade History Table** — Full trade log with inline note editing
- Time filters: 7d, 30d, 90d, All

### 📓 Trade Journal
- Automatically populated from on-chain trading activity
- Add notes, emotions (Confident / Neutral / Fearful / FOMO), and tags to any trade
- Search and filter through your trade history

### 💼 Portfolio
- Live wallet asset breakdown with allocation pie chart
- SOL price fetched from CoinGecko API
- SPL token listing with balances

### ⚙️ Settings
- Theme selection (Dark / Light / Cyberpunk)
- Notification toggle and drawdown alert threshold
- Export trading data as CSV
- Clear local cache

---

## Tech Stack

| Layer | Technology |
|----------|---------------------------------------------|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS |
| Charts | Recharts |
| Wallet | Solana Wallet Adapter (Phantom, Solflare, Torus) |
| Animations | Framer Motion |
| State | Zustand |
| Backend | Node.js, Express |
| Database | PostgreSQL (Supabase) |
| Blockchain | @solana/web3.js |

---

## Project Structure

```
deriverse-analytics/
├── backend/
│   ├── server.js          # Express API server
│   ├── schema.sql         # PostgreSQL schema (5 tables)
│   ├── package.json
│   └── .env               # Environment variables
├── frontend/
│   ├── src/
│   │   ├── App.tsx                    # Root component + wallet config
│   │   ├── main.tsx                   # Entry point
│   │   ├── index.css                  # Global styles + Tailwind
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx          # Wallet overview
│   │   │   ├── Analytics.tsx          # Trading analytics
│   │   │   ├── TradeJournal.tsx       # Trade journaling
│   │   │   ├── Portfolio.tsx          # Asset allocation
│   │   │   └── Settings.tsx           # User preferences
│   │   ├── components/
│   │   │   ├── layout.tsx             # Sidebar + navigation
│   │   │   └── analytics/
│   │   │       ├── KPIGrid.tsx        # Performance metric cards
│   │   │       ├── PerformanceCharts.tsx  # P&L, Win/Loss, Hourly charts
│   │   │       ├── CalendarView.tsx   # Daily P&L calendar
│   │   │       └── TradeHistoryTable.tsx  # Trade log table
│   │   ├── hooks/
│   │   │   └── useSolanaPortfolio.ts  # On-chain portfolio fetcher
│   │   └── store/
│   │       └── useSettingsStore.ts    # Zustand settings store
│   ├── tailwind.config.js
│   ├── vite.config.ts
│   └── package.json
├── README.md
└── QUICKSTART.md
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|---------------------------------------------|--------------------------------------|
| GET | `/api/health` | Health check |
| POST | `/api/solana/sync-wallet` | Sync on-chain trades for a wallet |
| GET | `/api/trades/:walletAddress` | Get all trades for a wallet |
| POST | `/api/trades` | Create a manual trade entry |
| PUT | `/api/trades/:id` | Update trade notes/tags/emotion |
| GET | `/api/analytics/:walletAddress` | Get comprehensive analytics |
| GET | `/api/analytics/:walletAddress/pnl-history` | Get P&L history for charts |

---

## Database Schema

| Table | Purpose |
|---------------------|-----------------------------------------------|
| `trades` | All trade records (auto-detected + manual) |
| `annotations` | Trade annotations (text, voice, screenshot) |
| `achievements` | Gamified trading milestones |
| `alerts` | Custom P&L alert configurations |
| `user_preferences` | Theme, notification, and display preferences |

---

## Connect

- **X (Twitter):** [@0xdivin3_](https://x.com/0xdivin3_)
- **Telegram:** [@the0xdivin3](https://t.me/the0xdivin3)

---

## License

MIT
