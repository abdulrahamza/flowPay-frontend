'use client';

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { login as apiLogin, signup as apiSignup } from '@/lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    // Restore session from localStorage on mount
    useEffect(() => {
        const savedToken = localStorage.getItem('flowpay_token');
        const savedUser = localStorage.getItem('flowpay_user');
        if (savedToken && savedUser) {
            setToken(savedToken);
            setUser(JSON.parse(savedUser));
        }
        setLoading(false);
    }, []);

    const saveSession = (tokenValue, userData) => {
        localStorage.setItem('flowpay_token', tokenValue);
        localStorage.setItem('flowpay_user', JSON.stringify(userData));
        setToken(tokenValue);
        setUser(userData);
    };

    const login = useCallback(async (email, password) => {
        const res = await apiLogin(email, password);
        const { token: tk } = res.data;
        // Decode JWT payload to get user info
        const payload = JSON.parse(atob(tk.split('.')[1]));
        const userData = { id: payload.id, username: payload.username, email: payload.email };
        saveSession(tk, userData);
        router.push('/dashboard');
        return res.data;
    }, [router]);

    const signup = useCallback(async (username, email, password) => {
        const res = await apiSignup(username, email, password);
        const { token: tk } = res.data;
        const payload = JSON.parse(atob(tk.split('.')[1]));
        const userData = { id: payload.id, username: payload.username, email: payload.email };
        saveSession(tk, userData);
        router.push('/dashboard');
        return res.data;
    }, [router]);

    const logout = useCallback(() => {
        localStorage.removeItem('flowpay_token');
        localStorage.removeItem('flowpay_user');
        setToken(null);
        setUser(null);
        router.push('/login');
    }, [router]);

    const isAuthenticated = !!token;

    return (
        <AuthContext.Provider value={{ user, token, loading, isAuthenticated, login, signup, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
};
