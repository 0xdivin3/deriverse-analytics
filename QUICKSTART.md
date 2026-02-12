# Quickstart Guide

Get Deriverse Analytics running locally in under 5 minutes.

## Prerequisites

- **Node.js** v18+
- **npm** v9+
- **PostgreSQL** database (or a [Supabase](https://supabase.com) project)

---

## 1. Clone & Install

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

---

## 2. Configure the Backend

Create or edit `backend/.env`:

```env
# Server
PORT=5000
NODE_ENV=development

# PostgreSQL Database (Supabase or local)
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@YOUR_HOST:5432/postgres

# Solana RPC
SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
```

### Initialize the Database

Run the schema against your PostgreSQL database:

```bash
cd backend
# Option A: Using psql directly
psql "YOUR_DATABASE_URL" -f schema.sql

# Option B: Using the npm script (local PostgreSQL only)
npm run init-db
```

This creates 5 tables: `trades`, `annotations`, `achievements`, `alerts`, and `user_preferences`.

---

## 3. Start the Backend

```bash
cd backend

# Development (auto-reload)
npm run dev

# Production
npm start
```

The API will be available at `http://localhost:5000`. Verify with:

```bash
curl http://localhost:5000/api/health
```

---

## 4. Start the Frontend

```bash
cd frontend
npm run dev
```

The dashboard will open at `http://localhost:3000`.

---

## 5. Connect Your Wallet

1. Click the wallet button in the sidebar
2. Connect with **Phantom**, **Solflare**, or **Torus**
3. Your portfolio data loads automatically from the Solana blockchain
4. Navigate to **Analytics** to view trading performance (requires trade data from the backend)

---

## Syncing On-Chain Trades

To populate your trade history, call the sync endpoint:

```bash
curl -X POST http://localhost:5000/api/solana/sync-wallet \
  -H "Content-Type: application/json" \
  -d '{"walletAddress": "YOUR_SOLANA_WALLET_ADDRESS"}'
```

This fetches your recent Solana transactions, parses trading activity, and stores it in the database.

---

## Available Scripts

### Backend

| Command | Description |
|-----------------|--------------------------------------|
| `npm run dev` | Start with auto-reload (nodemon) |
| `npm start` | Start in production mode |
| `npm run init-db` | Initialize database schema |

### Frontend

| Command | Description |
|-------------------|--------------------------------------|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |

---

## Troubleshooting

| Issue | Solution |
|----------------------------------|---------------------------------------------|
| "No Analytics Data" on Analytics | Ensure backend is running on port 5000 |
| SOL price shows $0 | CoinGecko API may be rate-limited; retry later |
| Wallet won't connect | Ensure you have a Solana wallet extension installed |
| Database connection error | Verify `DATABASE_URL` in `backend/.env` |
| Frontend build warnings | Chunk size warnings are expected and harmless |
