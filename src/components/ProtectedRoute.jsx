import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { motion } from 'framer-motion';
import { Scissors } from 'lucide-react';

export const ProtectedRoute = ({ children }) => {
    const { session, isAdmin, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen bg-obsidian flex items-center justify-center">
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}
                >
                    <Scissors size={48} className="text-champagne" />
                </motion.div>
            </div>
        );
    }

    if (!session) {
        return <Navigate to="/admin/login" replace />;
    }

    if (!isAdmin) {
        return (
            <div className="min-h-screen bg-obsidian flex items-center justify-center text-center px-6">
                <div className="space-y-4">
                    <h1 className="text-4xl font-bold text-ivory">Accesso Negato</h1>
                    <p className="text-ivory/60">Non hai i permessi per accedere a questa sezione.</p>
                    <a href="/" className="btn-magnetic bg-champagne text-obsidian inline-block mt-4">
                        Torna alla Home
                    </a>
                </div>
            </div>
        );
    }

    return children;
};
