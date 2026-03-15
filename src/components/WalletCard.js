'use client';

import { useState } from 'react';

export default function WalletCard({ walletAddress, balances, loading }) {
    const [copied, setCopied] = useState(false);

    // Find USDC balance or default to 0
    const usdcBalance = balances?.find(
        (b) => b.token?.symbol === 'USDC' || b.token?.name?.includes('USD Coin')
    );
    const displayAmount = usdcBalance ? parseFloat(usdcBalance.amount).toFixed(2) : '0.00';

    const truncateAddress = (addr) => {
        if (!addr) return '—';
        return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
    };

    const copyAddress = () => {
        if (walletAddress) {
            navigator.clipboard.writeText(walletAddress);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    if (loading) {
        return (
            <div className="card-glass wallet-card">
                <div className="wallet-balance-label">Available Balance</div>
                <div className="skeleton" style={{ width: 200, height: 48, marginBottom: 16 }} />
                <div className="skeleton" style={{ width: 240, height: 32 }} />
            </div>
        );
    }

    return (
        <div className="card-glass wallet-card">
            <div className="wallet-balance-label">Available Balance</div>
            <div className="wallet-balance-value">
                ${displayAmount}
                <span className="wallet-balance-symbol">USDC</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <span className="wallet-address" onClick={copyAddress} title="Click to copy">
                    {truncateAddress(walletAddress)}
                    <span style={{ fontSize: '0.7rem' }}>{copied ? '✅' : '📋'}</span>
                </span>
                <span className="wallet-network">
                    <span className="wallet-network-dot" />
                    Arc Testnet
                </span>
            </div>
        </div>
    );
}
