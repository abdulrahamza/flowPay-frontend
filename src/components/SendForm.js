'use client';

import { useState } from 'react';
import { transfer } from '@/lib/api';

export default function SendForm({ onSuccess }) {
    const [recipient, setRecipient] = useState('');
    const [amount, setAmount] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [explorerUrl, setExplorerUrl] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setExplorerUrl('');

        if (!recipient.trim() || !amount || !password) {
            setError('Please fill in all fields.');
            return;
        }

        if (isNaN(Number(amount)) || Number(amount) <= 0) {
            setError('Amount must be a positive number.');
            return;
        }

        setLoading(true);
        try {
            const res = await transfer(recipient.trim(), amount, password);
            const { transferId, status } = res.data;

            const displayRecipient = recipient.startsWith('0x')
                ? `${recipient.slice(0, 6)}…${recipient.slice(-4)}`
                : `@${recipient}`;

            setSuccess(`Sent ${amount} USDC to ${displayRecipient}! Transfer: ${transferId || 'pending'} (${status})`);

            setRecipient('');
            setAmount('');
            setPassword('');
            if (onSuccess) onSuccess(res.data);
        } catch (err) {
            const status = err.response?.status;
            const data = err.response?.data;
            // Backend returns { error: "...", details: ... }
            const backendError = data?.error || data?.message;

            if (status === 401) {
                setError('Invalid password. Please try again.');
            } else if (status === 404) {
                setError(backendError || 'Recipient not found.');
            } else {
                setError(backendError || 'Transfer failed.');
            }
            setPassword('');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="card">
            <div className="section-header">
                <h2 className="section-title">Send USDC</h2>
            </div>

            <form onSubmit={handleSubmit}>
                {error && <div className="alert alert-error">{error}</div>}
                {success && (
                    <div className="alert alert-success">
                        <p>{success}</p>
                        {explorerUrl && (
                            <a
                                href={explorerUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{
                                    color: 'var(--color-accent)',
                                    textDecoration: 'underline',
                                    fontSize: '0.85rem',
                                    marginTop: 4,
                                    display: 'inline-block',
                                }}
                            >
                                View on Arc Explorer ↗
                            </a>
                        )}
                    </div>
                )}

                <div className="form-group">
                    <label className="form-label" htmlFor="send-recipient">To</label>
                    <input
                        id="send-recipient"
                        className="form-input"
                        type="text"
                        placeholder="Username or 0x wallet address"
                        value={recipient}
                        onChange={(e) => setRecipient(e.target.value)}
                        disabled={loading}
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label" htmlFor="send-amount">Amount (USDC)</label>
                    <input
                        id="send-amount"
                        className="form-input"
                        type="number"
                        step="0.01"
                        min="0.01"
                        placeholder="0.00"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        disabled={loading}
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label" htmlFor="send-password">Confirm Password</label>
                    <input
                        id="send-password"
                        className="form-input"
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        disabled={loading}
                        required
                    />
                </div>

                <button
                    type="submit"
                    className="btn btn-primary btn-full"
                    disabled={loading}
                >
                    {loading ? (
                        <>
                            <span className="spinner" />
                            Sending…
                        </>
                    ) : (
                        'Send USDC →'
                    )}
                </button>
            </form>
        </div>
    );
}
