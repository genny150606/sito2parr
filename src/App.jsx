import React from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { ScrollToAnchor } from './components/ScrollToAnchor';
import { Home } from './pages/Home';
import { Booking } from './pages/Booking';
import { Services } from './pages/Services';
import { Team } from './pages/Team';
import { Contact } from './pages/Contact';
import { Admin } from './pages/Admin';

function App() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  return (
    <div className="relative">
      <div className="noise-overlay" />
      <ScrollToAnchor />
      {!isAdmin && <Navbar />}

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/prenotazioni" element={<Booking />} />
        <Route path="/servizi" element={<Services />} />
        <Route path="/team" element={<Team />} />
        <Route path="/contatti" element={<Contact />} />
        <Route path="/admin" element={<Admin />} />
      </Routes>

      <footer className="py-12 px-6 border-t border-white/5 text-center">
        <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row justify-between items-center gap-8 text-ivory/40 text-xs font-mono">
          <div className="flex items-center gap-2">
            <span className="text-champagne">●</span>
            <span>SYSTEM_LIVE: HAIR_LOVE_NAPOLI_V2.0</span>
          </div>
          <p>© 2026 HAIR LOVE PARRUCCHIERI. ESTABLISHED IN NAPOLI.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-ivory transition-colors">PRIVACY_POLICY</a>
            <a href="#" className="hover:text-ivory transition-colors">TERMINI_SERVIZIO</a>
            <a href="/admin" className="hover:text-ivory transition-colors text-champagne/40">ADMIN_PORTAL</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
