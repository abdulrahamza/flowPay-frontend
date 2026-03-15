'use client';

import { useAuth } from '@/context/AuthContext';

/**
 * Format a timestamp into a relative or short date string.
 */
function formatDate(dateStr) {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now - date;
    const diffMin = Math.floor(diffMs / 60000);
    const diffHr = Math.floor(diffMs / 3600000);
    const diffDay = Math.floor(diffMs / 86400000);

    if (diffMin < 1) return 'Just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHr < 24) return `${diffHr}h ago`;
    if (diffDay < 7) return `${diffDay}d ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function truncateHash(hash) {
    if (!hash) return '';
    return `${hash.slice(0, 8)}…${hash.slice(-4)}`;
}

export default function TransactionList({ transactions, limit }) {
    const { user } = useAuth();
    const items = limit ? transactions.slice(0, limit) : transactions;

    if (!items || items.length === 0) {
        return (
            <div className="empty-state">
                <div className="empty-state-icon">💸</div>
                <div className="empty-state-text">No transactions yet</div>
            </div>
        );
    }

    return (
        <div className="tx-list">
            {items.map((tx) => {
                const isSent = tx.sender_username === user?.username;
                return (
                    <div key={tx.id} className="tx-row">
                        <div className="tx-left">
                            <div className={`tx-icon ${isSent ? 'tx-icon-sent' : 'tx-icon-received'}`}>
                                {isSent ? '↑' : '↓'}
                            </div>
                            <div>
                                <div className="tx-user">
                                    {isSent
                                        ? `To ${tx.receiver_username ? `@${tx.receiver_username}` : truncateHash(tx.receiver_address)}`
                                        : `From @${tx.sender_username}`}
                                </div>
                                <div className="tx-date">{formatDate(tx.created_at)}</div>
                            </div>
                        </div>
                        <div className="tx-right">
                            <div className={`tx-amount ${isSent ? 'tx-amount-sent' : 'tx-amount-received'}`}>
                                {isSent ? '-' : '+'}{parseFloat(tx.amount).toFixed(2)} USDC
                            </div>
                            {tx.tx_hash && (
                                <div className="tx-hash">{truncateHash(tx.tx_hash)}</div>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
