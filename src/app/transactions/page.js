'use client';

import { useState, useEffect } from 'react';
import { getTransactions } from '@/lib/api';
import TransactionList from '@/components/TransactionList';

export default function TransactionsPage() {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await getTransactions();
                setTransactions(res.data.transactions);
            } catch (err) {
                console.error('Failed to fetch transactions:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    return (
        <div>
            <h1 className="page-title">Transactions</h1>
            <p className="page-subtitle">Your complete payment history</p>

            <div className="card">
                {loading ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        {[1, 2, 3, 4, 5].map((i) => (
                            <div key={i} className="skeleton" style={{ height: 56 }} />
                        ))}
                    </div>
                ) : (
                    <TransactionList transactions={transactions} />
                )}
            </div>
        </div>
    );
}
