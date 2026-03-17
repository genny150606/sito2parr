import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Mail, Eye, EyeOff, AlertCircle, Scissors } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { Navigate } from 'react-router-dom';

export const AdminLogin = () => {
    const { session, signIn, loading: authLoading } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [attempts, setAttempts] = useState(0);
    const [lockoutUntil, setLockoutUntil] = useState(null);
    const [countdown, setCountdown] = useState(0);

    // Countdown timer for lockout
    useEffect(() => {
        if (!lockoutUntil) return;
        const interval = setInterval(() => {
            const remaining = Math.ceil((lockoutUntil - Date.now()) / 1000);
            if (remaining <= 0) {
                setLockoutUntil(null);
                setCountdown(0);
                setAttempts(0);
            } else {
                setCountdown(remaining);
            }
        }, 1000);
        return () => clearInterval(interval);
    }, [lockoutUntil]);

    if (authLoading) {
        return (
            <div className="min-h-screen bg-obsidian flex items-center justify-center">
                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}>
                    <Scissors size={48} className="text-champagne" />
                </motion.div>
            </div>
        );
    }

    if (session) {
        return <Navigate to="/admin" replace />;
    }

    const isLocked = lockoutUntil && Date.now() < lockoutUntil;

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isLocked) return;

        setError('');
        setLoading(true);

        try {
            await signIn(email, password);
            // Redirect handled by session state change + Navigate above
        } catch (err) {
            const newAttempts = attempts + 1;
            setAttempts(newAttempts);
            setError('Credenziali non valide');

            if (newAttempts >= 3) {
                const lockTime = Date.now() + 30000; // 30 seconds
                setLockoutUntil(lockTime);
                setCountdown(30);
                setError('Troppi tentativi. Riprova tra 30 secondi.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-obsidian flex items-center justify-center px-6">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-md"
            >
                {/* Logo */}
                <div className="text-center mb-12">
                    <div className="w-16 h-16 bg-champagne rounded-full flex items-center justify-center mx-auto mb-6">
                        <span className="font-playfair text-obsidian font-bold text-2xl">H</span>
                    </div>
                    <h1 className="text-3xl font-bold tracking-tighter">
                        Hair Love <span className="text-ivory/30">Admin</span>
                    </h1>
                    <p className="text-ivory/40 text-sm mt-2 font-mono">MANAGEMENT_PORTAL_v2</p>
                </div>

                {/* Login Card */}
                <div className="glass-panel rounded-[2rem] p-10">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <label htmlFor="email" className="text-xs uppercase tracking-widest text-ivory/40 font-bold">
                                Email
                            </label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-ivory/20" size={18} />
                                <input
                                    id="email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 p-4 pl-12 rounded-xl focus:outline-none focus:border-champagne transition-colors"
                                    placeholder="admin@hairlove.it"
                                    required
                                    disabled={isLocked}
                                    autoComplete="email"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="password" className="text-xs uppercase tracking-widest text-ivory/40 font-bold">
                                Password
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-ivory/20" size={18} />
                                <input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 p-4 pl-12 pr-12 rounded-xl focus:outline-none focus:border-champagne transition-colors"
                                    placeholder="••••••••"
                                    required
                                    disabled={isLocked}
                                    autoComplete="current-password"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-ivory/20 hover:text-ivory/60 transition-colors"
                                    tabIndex={-1}
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <AnimatePresence>
                            {error && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="flex items-center gap-3 text-red-400 text-sm bg-red-400/10 p-4 rounded-xl"
                                    role="alert"
                                >
                                    <AlertCircle size={18} />
                                    <span>{error}</span>
                                    {countdown > 0 && (
                                        <span className="ml-auto font-mono font-bold">{countdown}s</span>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <button
                            type="submit"
                            disabled={loading || isLocked}
                            className="w-full btn-magnetic bg-champagne text-obsidian py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
                                    <Scissors size={20} />
                                </motion.div>
                            ) : isLocked ? (
                                `Bloccato (${countdown}s)`
                            ) : (
                                'Accedi'
                            )}
                        </button>
                    </form>

                    <div className="mt-8 text-center">
                        <a
                            href="/"
                            className="text-xs text-ivory/30 hover:text-ivory/60 transition-colors font-mono uppercase tracking-widest"
                        >
                            ← Torna al sito
                        </a>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};
