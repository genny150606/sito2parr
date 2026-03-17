import React, { Suspense } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { motion } from 'framer-motion';
import { Scissors } from 'lucide-react';
import { AuthProvider } from './hooks/useAuth';
import { Navbar } from './components/Navbar';
import { ScrollToAnchor } from './components/ScrollToAnchor';
import { ProtectedRoute } from './components/ProtectedRoute';
import { CookieBanner } from './components/CookieBanner';
import { Home } from './pages/Home';
import { Booking } from './pages/Booking';
import { Services } from './pages/Services';
import { Team } from './pages/Team';
import { Contact } from './pages/Contact';
import { Admin } from './pages/Admin';
import { AdminLogin } from './pages/AdminLogin';
import { PrivacyPolicy } from './pages/PrivacyPolicy';

const LoadingFallback = () => (
  <div className="min-h-screen bg-obsidian flex items-center justify-center">
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}
    >
      <Scissors size={48} className="text-champagne" />
    </motion.div>
  </div>
);

function AppContent() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  return (
    <div className="relative">
      <div className="noise-overlay" />
      <ScrollToAnchor />
      {!isAdmin && <Navbar />}

      <Suspense fallback={<LoadingFallback />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/prenotazioni" element={<Booking />} />
          <Route path="/servizi" element={<Services />} />
          <Route path="/team" element={<Team />} />
          <Route path="/contatti" element={<Contact />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin/*"
            element={
              <ProtectedRoute>
                <Admin />
              </ProtectedRoute>
            }
          />
        </Routes>
      </Suspense>

      {!isAdmin && (
        <footer className="py-12 px-6 border-t border-white/5 text-center">
          <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row justify-between items-center gap-8 text-ivory/40 text-xs font-mono">
            <div className="flex items-center gap-2">
              <span className="text-champagne">●</span>
              <span>SYSTEM_LIVE: HAIR_LOVE_NAPOLI_V2.0</span>
            </div>
            <p>© 2026 HAIR LOVE PARRUCCHIERI. ESTABLISHED IN NAPOLI.</p>
            <div className="flex gap-6">
              <a href="/privacy-policy" className="hover:text-ivory transition-colors">PRIVACY_POLICY</a>
              <a href="#" className="hover:text-ivory transition-colors">TERMINI_SERVIZIO</a>
              <a href="/admin/login" className="hover:text-ivory transition-colors text-champagne/40">ADMIN_PORTAL</a>
            </div>
          </div>
        </footer>
      )}

      {!isAdmin && <CookieBanner />}
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#1a1a2e',
            color: '#FAF8F5',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '1rem',
          },
          success: {
            iconTheme: { primary: '#C9A84C', secondary: '#0D0D12' },
          },
          error: {
            iconTheme: { primary: '#ef4444', secondary: '#0D0D12' },
          },
        }}
      />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
