import { useEffect, useState, useCallback } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { LAMPORTS_PER_SOL, ParsedAccountData } from '@solana/web3.js';
import { TOKEN_PROGRAM_ID } from '@solana/spl-token';

export interface Asset {
    symbol: string;
    name: string;
    amount: number;
    value: number;
    price: number;
    mint: string;
    pnl: number; // Placeholder for now as history is hard
    pnlPercent: number; // Placeholder
}

export const useSolanaPortfolio = () => {
    const { connection } = useConnection();
    const { publicKey } = useWallet();
    const [assets, setAssets] = useState<Asset[]>([]);
    const [loading, setLoading] = useState(false);
    const [totalValue, setTotalValue] = useState(0);

    const fetchPortfolio = useCallback(async () => {
        if (!publicKey) return;

        setLoading(true);
        try {
            // 1. Fetch SOL Balance
            const solBalance = await connection.getBalance(publicKey);
            const solAmount = solBalance / LAMPORTS_PER_SOL;

            // 2. Fetch SPL Tokens
            const tokenAccounts = await connection.getParsedTokenAccountsByOwner(publicKey, {
                programId: TOKEN_PROGRAM_ID,
            });

            const tokens = tokenAccounts.value.map((account) => {
                const parsedInfo = account.account.data.parsed.info;
                const mint = parsedInfo.mint;
                const amount = parsedInfo.tokenAmount.uiAmount;
                const decimals = parsedInfo.tokenAmount.decimals;
                return { mint, amount, decimals };
            }).filter(t => t.amount > 0);

            // 3. Fetch Prices (Mock/Oracle needed for real production apps without backend)
            // For this demo, we will use a public API if possible, or fallback relative to known mints.
            // Since we can't easily get all prices without a key, we'll try to fetch SOL price from Jupiter/CoinGecko 
            // and maybe some common tokens, otherwise default to 0 value but show amount.

            // Let's at least get SOL price.
            let solPrice = 0;
            try {
                const response = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd');
                const data = await response.json();
                solPrice = data.solana.usd;
            } catch (e) {
                console.error("Failed to fetch SOL price", e);
            }

            const solAsset: Asset = {
                symbol: 'SOL',
                name: 'Solana',
                amount: solAmount,
                value: solAmount * solPrice,
                price: solPrice,
                mint: 'So11111111111111111111111111111111111111112',
                pnl: 0,
                pnlPercent: 0
            };

            // For other tokens, we'd need a bulk price API. 
            // For now, we will list them with 0 value if price unknown, or mock specific known test tokens if needed.
            // We will map known mints if we want.

            const tokenAssets: Asset[] = tokens.map(t => ({
                symbol: t.mint.slice(0, 4) + '...' + t.mint.slice(-4), // Truncated mint as symbol
                name: 'Unknown Token',
                amount: t.amount,
                value: 0, // Needs price API
                price: 0,
                mint: t.mint,
                pnl: 0,
                pnlPercent: 0
            }));

            const allAssets = [solAsset, ...tokenAssets];
            setAssets(allAssets);
            setTotalValue(allAssets.reduce((acc, curr) => acc + curr.value, 0));

        } catch (error) {
            console.error("Error fetching portfolio:", error);
        } finally {
            setLoading(false);
        }
    }, [connection, publicKey]);

    useEffect(() => {
        fetchPortfolio();
    }, [fetchPortfolio]);

    return { assets, loading, totalValue, refetch: fetchPortfolio };
};
