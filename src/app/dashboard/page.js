'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { getWalletBalance, getTransactions } from '@/lib/api';
import WalletCard from '@/components/WalletCard';
import SendForm from '@/components/SendForm';
import TransactionList from '@/components/TransactionList';

export default function DashboardPage() {
    const [walletAddress, setWalletAddress] = useState('');
    const [balances, setBalances] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [walletLoading, setWalletLoading] = useState(true);
    const [txLoading, setTxLoading] = useState(true);

    const fetchWallet = useCallback(async () => {
        setWalletLoading(true);
        try {
            const res = await getWalletBalance();
            setWalletAddress(res.data.walletAddress);
            setBalances(res.data.balances);
        } catch (err) {
            console.error('Failed to fetch wallet:', err);
        } finally {
            setWalletLoading(false);
        }
    }, []);

    const fetchTransactions = useCallback(async () => {
        setTxLoading(true);
        try {
            const res = await getTransactions();
            setTransactions(res.data.transactions);
        } catch (err) {
            console.error('Failed to fetch transactions:', err);
        } finally {
            setTxLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchWallet();
        fetchTransactions();
    }, [fetchWallet, fetchTransactions]);

    const handleTransferSuccess = () => {
        // Refresh data after a successful transfer
        fetchWallet();
        fetchTransactions();
    };

    return (
        <div>
            <h1 className="page-title">Dashboard</h1>
            <p className="page-subtitle">Your FlowPay wallet overview</p>

            <WalletCard
                walletAddress={walletAddress}
                balances={balances}
                loading={walletLoading}
            />

            <div className="dashboard-grid">
                <SendForm onSuccess={handleTransferSuccess} />

                <div className="card">
                    <div className="section-header">
                        <h2 className="section-title">Recent Activity</h2>
                        <Link href="/transactions" className="section-link">
                            View all →
                        </Link>
                    </div>

                    {txLoading ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="skeleton" style={{ height: 56 }} />
                            ))}
                        </div>
                    ) : (
                        <TransactionList transactions={transactions} limit={5} />
                    )}
                </div>
            </div>
        </div>
    );
}
