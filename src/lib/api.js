import axios from 'axios';

// ─────────────────────────────────────────────────────────────
// FlowPay API Client
// ─────────────────────────────────────────────────────────────

const api = axios.create({
    baseURL: (process.env.NEXT_PUBLIC_API_URL 
        ? (process.env.NEXT_PUBLIC_API_URL.endsWith('/api') ? process.env.NEXT_PUBLIC_API_URL : process.env.NEXT_PUBLIC_API_URL + '/api')
        : 'http://localhost:6543/api'),
    headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request if available
api.interceptors.request.use((config) => {
    if (typeof window !== 'undefined') {
        const token = localStorage.getItem('flowpay_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    }
    return config;
});

// ── Auth ────────────────────────────────────────────────────
export const signup = (username, email, password) =>
    api.post('/auth/signup', { username, email, password });

export const login = (email, password) =>
    api.post('/auth/login', { email, password });

// ── Wallet ──────────────────────────────────────────────────
export const getWalletAddress = () =>
    api.get('/wallet/address');

export const getWalletBalance = () =>
    api.get('/wallet/balance');

// ── Transfer ────────────────────────────────────────────────
export const transfer = (recipient, amount, password) =>
    api.post('/transfer', { recipient, amount, password });

// ── Transactions ────────────────────────────────────────────
export const getTransactions = () =>
    api.get('/transactions');

export default api;
