import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    LayoutDashboard,
    CalendarDays,
    Users,
    TrendingUp,
    Scissors,
    BarChart3,
    Settings,
    Bell,
    Search,
    ChevronRight,
    ChevronLeft,
    Plus,
    Trash2,
    RefreshCw,
    ChevronDown,
    CheckCircle2,
    XCircle,
    LogOut,
    AlertTriangle
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';
import toast from 'react-hot-toast';

function cn(...inputs) {
    return twMerge(clsx(inputs));
}

// ── Confirm Dialog Component ──
const ConfirmDialog = ({ open, onClose, onConfirm, title, message }) => (
    <AnimatePresence>
        {open && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] flex items-center justify-center p-6">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="bg-white w-full max-w-sm rounded-[2rem] p-8 shadow-2xl text-center space-y-6"
                >
                    <div className="w-16 h-16 mx-auto rounded-full bg-red-50 flex items-center justify-center">
                        <AlertTriangle size={28} className="text-red-500" />
                    </div>
                    <div>
                        <h4 className="text-xl font-bold mb-2">{title || 'Sei sicuro?'}</h4>
                        <p className="text-sm text-black/50">{message || 'Questa azione non può essere annullata.'}</p>
                    </div>
                    <div className="flex gap-3">
                        <button onClick={onClose} className="flex-1 py-3 px-6 bg-black/5 rounded-xl font-bold text-sm hover:bg-black/10 transition-colors">
                            Annulla
                        </button>
                        <button onClick={() => { onConfirm(); onClose(); }} className="flex-1 py-3 px-6 bg-red-500 text-white rounded-xl font-bold text-sm hover:bg-red-600 transition-colors">
                            Elimina
                        </button>
                    </div>
                </motion.div>
            </div>
        )}
    </AnimatePresence>
);

// ── Widget Component ──
const Widget = ({ title, value, icon, trend }) => (
    <div className="bg-white p-8 rounded-[2rem] border border-black/5 shadow-sm space-y-4 hover:shadow-xl hover:shadow-black/[0.02] transition-all group">
        <div className="flex justify-between items-start">
            <div className="w-12 h-12 rounded-2xl bg-black/5 flex items-center justify-center group-hover:bg-black group-hover:text-white transition-colors">
                {icon}
            </div>
            {trend && <span className="text-[10px] font-bold text-green-500 bg-green-50 px-2 py-1 rounded-lg">{trend}</span>}
        </div>
        <div>
            <div className="text-[10px] font-bold uppercase tracking-[2px] text-black/40 mb-1">{title}</div>
            <div className="text-3xl font-bold tracking-tighter">{value}</div>
        </div>
    </div>
);

export const Admin = () => {
    const { signOut } = useAuth();
    const [view, setView] = useState('dashboard');
    const [bookings, setBookings] = useState([]);
    const [services, setServices] = useState([]);
    const [staff, setStaff] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isAddServiceOpen, setIsAddServiceOpen] = useState(false);
    const [isAddStaffOpen, setIsAddStaffOpen] = useState(false);
    const [newService, setNewService] = useState({ name: '', price: '', duration_minutes: '', category: 'Taglio' });
    const [newStaff, setNewStaff] = useState({ name: '', role: '', is_active: true });
    const [notifications, setNotifications] = useState([]);
    const [showNotifications, setShowNotifications] = useState(false);
    const [confirmDialog, setConfirmDialog] = useState({ open: false, onConfirm: null, title: '', message: '' });

    // Calendar state
    const [calendarDate, setCalendarDate] = useState(new Date());

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const [
                { data: bookingsData, error: bErr },
                { data: servicesData, error: sErr },
                { data: staffData, error: stErr }
            ] = await Promise.all([
                supabase.from('bookings').select('*, products_services(name, price, duration_minutes)').order('booking_date', { ascending: false }),
                supabase.from('products_services').select('*').order('name'),
                supabase.from('staff').select('*').order('name')
            ]);

            if (bErr) toast.error('Errore caricamento prenotazioni');
            if (sErr) toast.error('Errore caricamento servizi');
            if (stErr) toast.error('Errore caricamento staff');

            setBookings(bookingsData || []);
            setServices(servicesData || []);
            setStaff(staffData || []);

            const today = new Date().toISOString().split('T')[0];
            const todayBookings = (bookingsData || []).filter(b => b.booking_date === today);
            setNotifications([
                { id: 1, text: `${todayBookings.length} prenotazioni per oggi`, type: 'info', time: 'Adesso' },
            ]);
        } catch (error) {
            toast.error('Errore di connessione al database');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
        const subscription = supabase
            .channel('admin_changes')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, fetchData)
            .subscribe();
        return () => supabase.removeChannel(subscription);
    }, [fetchData]);

    // ── Real Stats Calculations ──
    const stats = useMemo(() => {
        const today = new Date().toISOString().split('T')[0];
        const now = new Date();
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];

        const todayCount = bookings.filter(b => b.booking_date === today).length;
        const activeStaffCount = staff.filter(s => s.is_active).length;

        // Revenue this month (confirmed + completed bookings)
        const monthBookings = bookings.filter(b =>
            b.booking_date >= monthStart &&
            (b.status === 'confirmed' || b.status === 'completed')
        );
        const monthRevenue = monthBookings.reduce((sum, b) => sum + (b.products_services?.price || 0), 0);

        // Customer satisfaction: (non-cancelled) / (total - pending) * 100
        const totalNonPending = bookings.filter(b => b.status !== 'pending').length;
        const nonCancelled = bookings.filter(b => b.status === 'confirmed' || b.status === 'completed').length;
        const satisfaction = totalNonPending > 0 ? Math.round((nonCancelled / totalNonPending) * 100) : 0;

        return {
            todayBookings: todayCount,
            estRevenue: `€${monthRevenue.toLocaleString('it-IT')}`,
            activeStaff: activeStaffCount,
            customerSat: totalNonPending > 0 ? `${satisfaction}%` : 'N/A'
        };
    }, [bookings, staff]);

    // ── Real Insights Calculations ──
    const insights = useMemo(() => {
        // Top service by number of bookings
        const serviceCounts = {};
        bookings.forEach(b => {
            const name = b.products_services?.name;
            if (name) serviceCounts[name] = (serviceCounts[name] || 0) + 1;
        });
        const topService = Object.entries(serviceCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A';

        // Peak hour
        const hourCounts = {};
        bookings.forEach(b => {
            if (b.booking_time) {
                const hour = b.booking_time.substring(0, 2);
                hourCounts[hour] = (hourCounts[hour] || 0) + 1;
            }
        });
        const peakHourEntry = Object.entries(hourCounts).sort((a, b) => b[1] - a[1])[0];
        const peakHour = peakHourEntry ? `${peakHourEntry[0]}:00 - ${String(Number(peakHourEntry[0]) + 1).padStart(2, '0')}:00` : 'N/A';

        // Efficiency: completed / (confirmed + completed) * 100
        const completed = bookings.filter(b => b.status === 'completed').length;
        const confirmedOrCompleted = bookings.filter(b => b.status === 'confirmed' || b.status === 'completed').length;
        const efficiency = confirmedOrCompleted > 0 ? `${Math.round((completed / confirmedOrCompleted) * 100)}%` : 'N/A';

        return { topService, peakHour, efficiency };
    }, [bookings]);

    // ── Real Revenue Chart Data (last 12 months) ──
    const revenueChartData = useMemo(() => {
        const months = [];
        const now = new Date();
        for (let i = 11; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            const label = d.toLocaleString('it-IT', { month: 'short' }).toUpperCase();
            const monthBookings = bookings.filter(b => {
                if (!b.booking_date) return false;
                return b.booking_date.startsWith(monthKey) && (b.status === 'confirmed' || b.status === 'completed');
            });
            const revenue = monthBookings.reduce((sum, b) => sum + (b.products_services?.price || 0), 0);
            months.push({ label, revenue, key: monthKey });
        }
        const maxRevenue = Math.max(...months.map(m => m.revenue), 1);
        return months.map(m => ({ ...m, percent: Math.round((m.revenue / maxRevenue) * 100) }));
    }, [bookings]);

    // ── CRM Data ──
    const customers = useMemo(() => {
        const customerMap = bookings.reduce((acc, b) => {
            const key = b.customer_email;
            if (!key) return acc;
            if (!acc[key]) acc[key] = { name: b.customer_name, email: b.customer_email, visits: 0, totalSpent: 0, lastVisit: b.booking_date, firstVisit: b.created_at };
            acc[key].visits++;
            acc[key].totalSpent += b.products_services?.price || 0;
            if (new Date(b.booking_date) > new Date(acc[key].lastVisit)) acc[key].lastVisit = b.booking_date;
            if (new Date(b.created_at) < new Date(acc[key].firstVisit)) acc[key].firstVisit = b.created_at;
            return acc;
        }, {});
        return Object.values(customerMap).sort((a, b) => b.visits - a.visits);
    }, [bookings]);

    // New this month (real calculation)
    const newThisMonth = useMemo(() => {
        const now = new Date();
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        return customers.filter(c => new Date(c.firstVisit) >= monthStart).length;
    }, [customers]);

    // ── Calendar Helpers ──
    const calendarYear = calendarDate.getFullYear();
    const calendarMonth = calendarDate.getMonth();
    const daysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate();
    const firstDayOfWeek = (new Date(calendarYear, calendarMonth, 1).getDay() + 6) % 7; // Monday = 0
    const monthNames = ['Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno', 'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'];

    const prevMonth = () => setCalendarDate(new Date(calendarYear, calendarMonth - 1, 1));
    const nextMonth = () => setCalendarDate(new Date(calendarYear, calendarMonth + 1, 1));

    const getBookingsForDay = (day) => {
        const dateStr = `${calendarYear}-${String(calendarMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        return bookings.filter(b => b.booking_date === dateStr);
    };

    // ── Handlers with Toast + Confirm ──
    const handleUpdateStatus = async (id, status) => {
        const { error } = await supabase.from('bookings').update({ status }).eq('id', id);
        if (error) toast.error('Errore aggiornamento status');
        else { toast.success(`Status aggiornato: ${status}`); fetchData(); }
    };

    const handleDeleteBooking = (id) => {
        setConfirmDialog({
            open: true,
            title: 'Elimina Prenotazione',
            message: 'Sei sicuro? Questa azione non può essere annullata.',
            onConfirm: async () => {
                const { error } = await supabase.from('bookings').delete().eq('id', id);
                if (error) toast.error('Errore eliminazione prenotazione');
                else { toast.success('Prenotazione eliminata'); fetchData(); }
            }
        });
    };

    const handleAddService = async (e) => {
        e.preventDefault();
        const { error } = await supabase.from('products_services').insert([{
            name: newService.name,
            price: Number(newService.price),
            duration_minutes: Number(newService.duration_minutes),
            category: newService.category
        }]);
        if (error) toast.error('Errore aggiunta servizio: ' + error.message);
        else {
            toast.success('Servizio aggiunto!');
            setIsAddServiceOpen(false);
            setNewService({ name: '', price: '', duration_minutes: '', category: 'Taglio' });
            fetchData();
        }
    };

    const handleDeleteService = (id) => {
        setConfirmDialog({
            open: true,
            title: 'Elimina Servizio',
            message: 'Sei sicuro? Il servizio verrà rimosso definitivamente.',
            onConfirm: async () => {
                const { error } = await supabase.from('products_services').delete().eq('id', id);
                if (error) toast.error('Errore eliminazione servizio');
                else { toast.success('Servizio eliminato'); fetchData(); }
            }
        });
    };

    const handleAddStaff = async (e) => {
        e.preventDefault();
        const { error } = await supabase.from('staff').insert([newStaff]);
        if (error) toast.error('Errore aggiunta staff: ' + error.message);
        else {
            toast.success('Staff aggiunto!');
            setIsAddStaffOpen(false);
            setNewStaff({ name: '', role: '', is_active: true });
            fetchData();
        }
    };

    const handleRemoveStaff = (id) => {
        setConfirmDialog({
            open: true,
            title: 'Rimuovi Collaboratore',
            message: 'Sei sicuro? Il collaboratore verrà rimosso definitivamente.',
            onConfirm: async () => {
                const { error } = await supabase.from('staff').delete().eq('id', id);
                if (error) toast.error('Errore rimozione staff');
                else { toast.success('Staff rimosso'); fetchData(); }
            }
        });
    };

    const handleLogout = async () => {
        try {
            await signOut();
            toast.success('Logout effettuato');
        } catch (err) {
            toast.error('Errore durante il logout');
        }
    };

    const sidebarItems = [
        { id: 'dashboard', icon: <LayoutDashboard size={20} />, label: 'Overview' },
        { id: 'bookings', icon: <CheckCircle2 size={20} />, label: 'Bookings' },
        { id: 'calendar', icon: <CalendarDays size={20} />, label: 'Schedule' },
        { id: 'services', icon: <Scissors size={20} />, label: 'Services' },
        { id: 'customers', icon: <Users size={20} />, label: 'CRM' },
        { id: 'financials', icon: <BarChart3 size={20} />, label: 'Revenue' },
        { id: 'team', icon: <Users size={20} />, label: 'Staff' },
        { id: 'settings', icon: <Settings size={20} />, label: 'System' },
    ];

    return (
        <div className="flex min-h-screen bg-[#F8F8F8] text-black font-sans selection:bg-black selection:text-white">
            {/* Confirm Dialog */}
            <ConfirmDialog
                open={confirmDialog.open}
                onClose={() => setConfirmDialog({ ...confirmDialog, open: false })}
                onConfirm={confirmDialog.onConfirm}
                title={confirmDialog.title}
                message={confirmDialog.message}
            />

            {/* Sidebar */}
            <aside className="w-80 border-r border-black/5 p-10 flex flex-col fixed h-full bg-white z-40">
                <div className="mb-16">
                    <div className="text-[10px] font-bold uppercase tracking-[6px] text-black/40 mb-2">Management</div>
                    <div className="text-3xl font-bold tracking-tighter">HAIR<span className="text-black/20">LOVE</span></div>
                </div>

                <nav className="space-y-2 flex-grow">
                    {sidebarItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => setView(item.id)}
                            className={cn(
                                "w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all font-bold text-sm",
                                view === item.id
                                    ? "bg-black text-white shadow-xl shadow-black/10 scale-[1.02]"
                                    : "text-black/40 hover:text-black hover:bg-black/5"
                            )}
                        >
                            {item.icon}
                            {item.label}
                        </button>
                    ))}
                </nav>

                <div className="pt-8 border-t border-black/5 space-y-4">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-red-500 hover:bg-red-50 transition-all font-bold text-sm"
                    >
                        <LogOut size={20} />
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-grow ml-80 p-16 relative">
                {/* Top Header */}
                <header className="flex justify-between items-center mb-16 relative z-30">
                    <div className="space-y-1">
                        <div className="text-[10px] font-bold uppercase tracking-[4px] text-black/40">System_Status.v2</div>
                        <h2 className="text-4xl font-bold tracking-tighter flex items-center gap-3">
                            {sidebarItems.find(i => i.id === view)?.label}
                            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                        </h2>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-black/20" size={18} />
                            <input
                                type="text"
                                placeholder="Search records..."
                                className="bg-white border border-black/5 rounded-2xl pl-12 pr-6 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black/5 w-64 shadow-sm"
                            />
                        </div>

                        <div className="relative">
                            <button
                                onClick={() => setShowNotifications(!showNotifications)}
                                className="w-12 h-12 rounded-2xl bg-white border border-black/5 flex items-center justify-center shadow-sm hover:bg-black hover:text-white transition-all relative"
                            >
                                <Bell size={20} />
                                {notifications.length > 0 && <span className="absolute top-3 right-3 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>}
                            </button>

                            <AnimatePresence>
                                {showNotifications && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                        className="absolute right-0 mt-4 w-80 bg-white rounded-3xl border border-black/5 shadow-2xl p-6 z-50"
                                    >
                                        <h4 className="font-bold text-sm mb-4">Notifiche</h4>
                                        <div className="space-y-4">
                                            {notifications.map(n => (
                                                <div key={n.id} className="p-4 rounded-2xl bg-black/5">
                                                    <div className="text-xs font-bold leading-tight mb-1">{n.text}</div>
                                                    <div className="text-[9px] text-black/40 font-mono italic">{n.time}</div>
                                                </div>
                                            ))}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </header>

                <AnimatePresence mode="wait">
                    {/* ── DASHBOARD ── */}
                    {view === 'dashboard' && (
                        <motion.div key="dashboard" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-12">
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                <Widget title="Prenotazioni Oggi" value={stats.todayBookings} icon={<CalendarDays className="text-blue-500" />} />
                                <Widget title="Revenue Mese" value={stats.estRevenue} icon={<TrendingUp className="text-green-500" />} />
                                <Widget title="Staff Attivo" value={stats.activeStaff} icon={<Users className="text-orange-500" />} />
                                <Widget title="% Soddisfazione" value={stats.customerSat} icon={<CheckCircle2 className="text-purple-500" />} />
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                <div className="lg:col-span-2 bg-white rounded-[2.5rem] border border-black/5 p-10 shadow-sm overflow-hidden">
                                    <div className="flex justify-between items-center mb-8">
                                        <h3 className="text-xl font-bold">Prenotazioni Recenti</h3>
                                        <button onClick={() => setView('bookings')} className="text-xs font-bold uppercase tracking-widest text-black/40 hover:text-black flex items-center gap-1 transition-colors">
                                            Vedi Tutte <ChevronRight size={14} />
                                        </button>
                                    </div>

                                    <div className="space-y-4">
                                        {loading ? (
                                            <div className="py-20 text-center text-black/20">Caricamento...</div>
                                        ) : bookings.length === 0 ? (
                                            <div className="py-20 text-center text-black/20">Nessuna prenotazione.</div>
                                        ) : (
                                            bookings.slice(0, 5).map(booking => (
                                                <div key={booking.id} className="group p-5 rounded-3xl hover:bg-black/5 transition-all flex items-center justify-between">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-12 h-12 rounded-2xl bg-black/5 flex items-center justify-center font-bold">
                                                            {booking.customer_name?.[0] || '?'}
                                                        </div>
                                                        <div>
                                                            <div className="font-bold text-sm">{booking.customer_name}</div>
                                                            <div className="text-[10px] text-black/40 font-mono mt-0.5">
                                                                {booking.products_services?.name || 'N/A'} • {booking.booking_time}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <span className={cn(
                                                        "text-[9px] font-bold uppercase tracking-widest px-3 py-1 rounded-full border",
                                                        booking.status === 'confirmed' ? "bg-green-50 text-green-600 border-green-100" :
                                                            booking.status === 'completed' ? "bg-blue-50 text-blue-600 border-blue-100" :
                                                                booking.status === 'pending' ? "bg-yellow-50 text-yellow-600 border-yellow-100" :
                                                                    "bg-red-50 text-red-600 border-red-100"
                                                    )}>
                                                        {booking.status}
                                                    </span>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>

                                <div className="bg-black rounded-[2.5rem] p-10 text-white relative overflow-hidden">
                                    <div className="relative z-10 space-y-12">
                                        <div className="space-y-2">
                                            <div className="text-[10px] font-bold uppercase tracking-widest text-white/40">Analisi in Tempo Reale</div>
                                            <h3 className="text-2xl font-bold tracking-tighter">Performance</h3>
                                        </div>
                                        <div className="space-y-6">
                                            <div className="flex justify-between items-end border-b border-white/10 pb-4">
                                                <div className="text-[10px] text-white/40 uppercase">Top Servizio</div>
                                                <div className="font-bold">{insights.topService}</div>
                                            </div>
                                            <div className="flex justify-between items-end border-b border-white/10 pb-4">
                                                <div className="text-[10px] text-white/40 uppercase">Ora di Punta</div>
                                                <div className="font-bold">{insights.peakHour}</div>
                                            </div>
                                            <div className="flex justify-between items-end">
                                                <div className="text-[10px] text-white/40 uppercase">Efficiency</div>
                                                <div className="font-bold text-green-400">{insights.efficiency}</div>
                                            </div>
                                        </div>
                                    </div>
                                    <Scissors size={120} className="absolute -bottom-10 -right-10 text-white/5 -rotate-12" />
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* ── BOOKINGS ── */}
                    {view === 'bookings' && (
                        <motion.div key="bookings" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="bg-white rounded-[2.5rem] border border-black/5 p-10 shadow-sm">
                            <div className="flex justify-between items-center mb-10">
                                <h3 className="text-xl font-bold">Gestione Prenotazioni</h3>
                                <button onClick={fetchData} className="p-3 bg-black text-white rounded-xl hover:scale-105 transition-all">
                                    <RefreshCw size={18} />
                                </button>
                            </div>

                            <table className="w-full text-left">
                                <thead>
                                    <tr className="text-[10px] uppercase font-bold text-black/40 border-b border-black/5">
                                        <th className="pb-4 px-4">Cliente</th>
                                        <th className="pb-4 px-4">Servizio</th>
                                        <th className="pb-4 px-4">Data/Ora</th>
                                        <th className="pb-4 px-4">Status</th>
                                        <th className="pb-4 px-4 text-right">Azioni</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-black/5">
                                    {bookings.map(b => (
                                        <tr key={b.id} className="group hover:bg-black/[0.01] transition-colors">
                                            <td className="py-5 px-4 font-bold text-sm">
                                                <div>{b.customer_name}</div>
                                                <div className="text-[10px] text-black/30 font-normal">{b.customer_email}</div>
                                            </td>
                                            <td className="py-5 px-4 text-sm font-medium">{b.products_services?.name || '---'}</td>
                                            <td className="py-5 px-4">
                                                <div className="text-xs font-bold">{b.booking_date}</div>
                                                <div className="text-[10px] text-black/40">{b.booking_time}</div>
                                            </td>
                                            <td className="py-5 px-4">
                                                <span className={cn(
                                                    "text-[9px] font-bold uppercase tracking-widest px-2 py-1 rounded-md border",
                                                    b.status === 'confirmed' ? "bg-green-50 text-green-600 border-green-100" :
                                                        b.status === 'pending' ? "bg-yellow-50 text-yellow-600 border-yellow-100" :
                                                            b.status === 'completed' ? "bg-blue-50 text-blue-600 border-blue-100" :
                                                                "bg-red-50 text-red-600 border-red-100"
                                                )}>
                                                    {b.status}
                                                </span>
                                            </td>
                                            <td className="py-5 px-4 text-right space-x-2">
                                                <button onClick={() => handleUpdateStatus(b.id, 'confirmed')} className="p-2 text-black/10 hover:text-green-500 transition-colors" title="Conferma">
                                                    <CheckCircle2 size={16} />
                                                </button>
                                                <button onClick={() => handleUpdateStatus(b.id, 'cancelled')} className="p-2 text-black/10 hover:text-yellow-600 transition-colors" title="Annulla">
                                                    <XCircle size={16} />
                                                </button>
                                                <button onClick={() => handleDeleteBooking(b.id)} className="p-2 text-black/10 hover:text-red-500 transition-colors" title="Elimina">
                                                    <Trash2 size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </motion.div>
                    )}

                    {/* ── CALENDAR (Dynamic) ── */}
                    {view === 'calendar' && (
                        <motion.div key="calendar" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} className="bg-white rounded-[2.5rem] border border-black/5 p-10 shadow-sm">
                            <div className="flex justify-between items-center mb-10">
                                <h3 className="text-xl font-bold">Planning Mensile</h3>
                                <div className="flex items-center gap-4">
                                    <button onClick={prevMonth} className="p-2 bg-black/5 rounded-xl hover:bg-black hover:text-white transition-all">
                                        <ChevronLeft size={18} />
                                    </button>
                                    <span className="text-sm font-bold uppercase tracking-widest min-w-[160px] text-center">
                                        {monthNames[calendarMonth]} {calendarYear}
                                    </span>
                                    <button onClick={nextMonth} className="p-2 bg-black/5 rounded-xl hover:bg-black hover:text-white transition-all">
                                        <ChevronRight size={18} />
                                    </button>
                                </div>
                            </div>
                            <div className="grid grid-cols-7 gap-4">
                                {['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'].map(day => (
                                    <div key={day} className="text-center text-[10px] font-bold uppercase tracking-widest text-black/30 pb-4">{day}</div>
                                ))}
                                {/* Empty cells for offset */}
                                {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                                    <div key={`empty-${i}`} className="aspect-square" />
                                ))}
                                {/* Days */}
                                {Array.from({ length: daysInMonth }).map((_, i) => {
                                    const day = i + 1;
                                    const dayBookings = getBookingsForDay(day);
                                    const hasConfirmed = dayBookings.some(b => b.status === 'confirmed' || b.status === 'completed');
                                    const hasPending = dayBookings.some(b => b.status === 'pending');
                                    const hasCancelled = dayBookings.some(b => b.status === 'cancelled');
                                    const isToday = new Date().toISOString().split('T')[0] === `${calendarYear}-${String(calendarMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

                                    return (
                                        <div
                                            key={day}
                                            className={cn(
                                                "aspect-square rounded-2xl border p-3 hover:bg-black/5 transition-all cursor-pointer group relative",
                                                isToday ? "border-black/20 bg-black/[0.03]" : "border-black/[0.03]"
                                            )}
                                        >
                                            <span className={cn(
                                                "text-sm font-bold transition-colors",
                                                isToday ? "text-black" : "text-black/20 group-hover:text-black"
                                            )}>{day}</span>
                                            {dayBookings.length > 0 && (
                                                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
                                                    {hasConfirmed && <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />}
                                                    {hasPending && <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full" />}
                                                    {hasCancelled && <div className="w-1.5 h-1.5 bg-red-500 rounded-full" />}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </motion.div>
                    )}

                    {/* ── SERVICES ── */}
                    {view === 'services' && (
                        <motion.div key="services" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-8">
                            <div className="flex justify-between items-center">
                                <h3 className="text-xl font-bold">Menu Servizi</h3>
                                <button onClick={() => setIsAddServiceOpen(true)} className="bg-black text-white px-6 py-3 rounded-2xl font-bold text-sm flex items-center gap-2 shadow-xl shadow-black/10 hover:scale-105 transition-all">
                                    <Plus size={18} /> Nuovo Servizio
                                </button>
                            </div>

                            <div className="bg-white rounded-[2.5rem] border border-black/5 p-10 shadow-sm overflow-hidden">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="text-[10px] uppercase font-bold text-black/40 border-b border-black/5">
                                            <th className="pb-4 px-4">Servizio</th>
                                            <th className="pb-4 px-4">Categoria</th>
                                            <th className="pb-4 px-4 text-center">Durata</th>
                                            <th className="pb-4 px-4">Prezzo</th>
                                            <th className="pb-4 px-4 text-right">Azioni</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-black/5">
                                        {services.map(s => (
                                            <tr key={s.id} className="group hover:bg-black/[0.01] transition-colors">
                                                <td className="py-5 px-4 font-bold text-sm">{s.name}</td>
                                                <td className="py-5 px-4"><span className="text-[10px] font-bold bg-black/5 px-2 py-1 rounded-md uppercase tracking-widest">{s.category}</span></td>
                                                <td className="py-5 px-4 text-center font-mono text-xs">{s.duration_minutes || s.duration}m</td>
                                                <td className="py-5 px-4 font-bold text-sm">€{s.price}</td>
                                                <td className="py-5 px-4 text-right">
                                                    <button onClick={() => handleDeleteService(s.id)} className="p-2 text-black/10 hover:text-red-500 transition-colors">
                                                        <Trash2 size={16} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <AnimatePresence>
                                {isAddServiceOpen && (
                                    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-6">
                                        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="bg-white w-full max-w-md rounded-[2.5rem] p-10 shadow-2xl relative">
                                            <button onClick={() => setIsAddServiceOpen(false)} className="absolute top-8 right-8 text-black/20 hover:text-black transition-colors"><XCircle size={24} /></button>
                                            <h4 className="text-2xl font-bold tracking-tighter mb-8 text-center uppercase">Nuovo Servizio</h4>
                                            <form onSubmit={handleAddService} className="space-y-6">
                                                <input required type="text" placeholder="Nome Servizio" maxLength={80} value={newService.name} onChange={e => setNewService({ ...newService, name: e.target.value })} className="w-full bg-black/5 border-none p-4 rounded-xl outline-none" />
                                                <select value={newService.category} onChange={e => setNewService({ ...newService, category: e.target.value })} className="w-full bg-black/5 border-none p-4 rounded-xl outline-none">
                                                    {['Taglio', 'Colore', 'Trattamento', 'Piega', 'Uomo', 'Sposa'].map(c => (
                                                        <option key={c} value={c}>{c}</option>
                                                    ))}
                                                </select>
                                                <div className="grid grid-cols-2 gap-4">
                                                    <input required type="number" min="1" max="9999" step="0.01" placeholder="Prezzo (€)" value={newService.price} onChange={e => setNewService({ ...newService, price: e.target.value })} className="w-full bg-black/5 border-none p-4 rounded-xl outline-none" />
                                                    <input required type="number" min="1" max="480" placeholder="Durata (min)" value={newService.duration_minutes} onChange={e => setNewService({ ...newService, duration_minutes: e.target.value })} className="w-full bg-black/5 border-none p-4 rounded-xl outline-none" />
                                                </div>
                                                <button type="submit" className="w-full bg-black text-white py-4 rounded-2xl font-bold transition-all shadow-xl shadow-black/10">Salva Servizio</button>
                                            </form>
                                        </motion.div>
                                    </div>
                                )}
                            </AnimatePresence>
                        </motion.div>
                    )}

                    {/* ── CRM / CUSTOMERS ── */}
                    {view === 'customers' && (
                        <motion.div key="customers" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="bg-white rounded-[2.5rem] border border-black/5 p-10 shadow-sm">
                            <h3 className="text-xl font-bold mb-8">Customer Management</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                                <div className="p-6 bg-black text-white rounded-3xl">
                                    <div className="text-[10px] font-bold uppercase tracking-widest text-white/40 mb-2">Contatti Totali</div>
                                    <div className="text-3xl font-bold">{customers.length}</div>
                                </div>
                                <div className="p-6 bg-blue-50 border border-blue-100 rounded-3xl text-blue-600">
                                    <div className="text-[10px] font-bold uppercase tracking-widest opacity-60 mb-2">Nuovi Questo Mese</div>
                                    <div className="text-3xl font-bold">+{newThisMonth}</div>
                                </div>
                                <div className="p-6 bg-purple-50 border border-purple-100 rounded-3xl text-purple-600">
                                    <div className="text-[10px] font-bold uppercase tracking-widest opacity-60 mb-2">Clienti VIP</div>
                                    <div className="text-3xl font-bold">{customers.filter(c => c.visits >= 3).length}</div>
                                </div>
                            </div>

                            <table className="w-full text-left">
                                <thead>
                                    <tr className="text-[10px] uppercase font-bold text-black/40 border-b border-black/5">
                                        <th className="pb-4 px-4">Cliente</th>
                                        <th className="pb-4 px-4 text-center">Visite</th>
                                        <th className="pb-4 px-4">Spesa Totale</th>
                                        <th className="pb-4 px-4 text-right">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-black/5">
                                    {customers.map(c => (
                                        <tr key={c.email} className="group hover:bg-black/[0.01] transition-colors">
                                            <td className="py-5 px-4 font-bold text-sm">
                                                <div>{c.name}</div>
                                                <div className="text-xs text-black/40 font-normal">{c.email}</div>
                                            </td>
                                            <td className="py-5 px-4 text-center font-bold">{c.visits}</td>
                                            <td className="py-5 px-4 font-bold text-sm">€{c.totalSpent}</td>
                                            <td className="py-5 px-4 text-right">
                                                {c.visits >= 3 ? (
                                                    <span className="text-[9px] bg-purple-500 text-white px-2 py-0.5 rounded-full font-bold uppercase tracking-widest">VIP</span>
                                                ) : (
                                                    <span className="text-[9px] bg-black/5 px-2 py-0.5 rounded-full font-bold uppercase tracking-widest text-black/40">GUEST</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </motion.div>
                    )}

                    {/* ── REVENUE (Real Chart) ── */}
                    {view === 'financials' && (
                        <motion.div key="financials" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="p-8 bg-white rounded-[2rem] border border-black/5 shadow-sm">
                                    <h4 className="text-[10px] font-bold uppercase tracking-[2px] text-black/40 mb-2">Revenue Questo Mese</h4>
                                    <div className="text-3xl font-bold tracking-tighter text-green-500">{stats.estRevenue}</div>
                                </div>
                                <div className="p-8 bg-white rounded-[2rem] border border-black/5 shadow-sm">
                                    <h4 className="text-[10px] font-bold uppercase tracking-[2px] text-black/40 mb-2">Ticket Medio</h4>
                                    <div className="text-3xl font-bold tracking-tighter">
                                        €{bookings.length > 0 ? Math.round(bookings.reduce((s, b) => s + (b.products_services?.price || 0), 0) / bookings.length) : 0}
                                    </div>
                                </div>
                                <div className="p-8 bg-white rounded-[2rem] border border-black/5 shadow-sm">
                                    <h4 className="text-[10px] font-bold uppercase tracking-[2px] text-black/40 mb-2">Totale Prenotazioni</h4>
                                    <div className="text-3xl font-bold tracking-tighter">{bookings.length}</div>
                                </div>
                            </div>

                            <div className="bg-black text-white rounded-[3rem] p-10 relative overflow-hidden">
                                <div className="flex justify-between items-start mb-12 relative z-10">
                                    <div>
                                        <h3 className="text-2xl font-bold tracking-tighter">Analisi Revenue</h3>
                                        <p className="text-white/40 text-sm">Ultimi 12 mesi (dati reali)</p>
                                    </div>
                                    <span className="px-3 py-1 bg-white/10 rounded-lg text-[10px] font-bold uppercase tracking-widest">Realtime</span>
                                </div>

                                <div className="flex items-end justify-between h-48 gap-4 px-4 relative z-10">
                                    {revenueChartData.map((m) => (
                                        <div key={m.key} className="flex-grow flex flex-col items-center gap-3">
                                            <motion.div
                                                initial={{ height: 0 }}
                                                animate={{ height: `${Math.max(m.percent, 2)}%` }}
                                                className="w-full bg-gradient-to-t from-white/5 to-white/20 rounded-t-xl hover:from-white/40 transition-colors relative group"
                                            >
                                                <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-white text-black px-2 py-1 rounded text-[10px] font-bold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">€{m.revenue}</div>
                                            </motion.div>
                                            <span className="text-[9px] font-bold text-white/20 uppercase tracking-widest">{m.label}</span>
                                        </div>
                                    ))}
                                </div>
                                <BarChart3 className="absolute top-10 right-10 text-white/5 w-32 h-32 -rotate-12" />
                            </div>
                        </motion.div>
                    )}

                    {/* ── TEAM ── */}
                    {view === 'team' && (
                        <motion.div key="team" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
                            <div className="flex justify-between items-center">
                                <h3 className="text-xl font-bold">Team Management</h3>
                                <button onClick={() => setIsAddStaffOpen(true)} className="bg-black text-white px-6 py-3 rounded-2xl font-bold text-sm flex items-center gap-2 shadow-xl shadow-black/10 hover:scale-105 transition-all">
                                    <Users size={18} /> Nuovo Collaboratore
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {staff.map((member) => (
                                    <div key={member.id} className="bg-white p-8 rounded-[2rem] border border-black/5 shadow-sm space-y-6 group relative">
                                        <button onClick={() => handleRemoveStaff(member.id)} className="absolute top-6 right-6 p-2 text-black/20 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all">
                                            <Trash2 size={20} />
                                        </button>
                                        <div className="w-16 h-16 rounded-2xl bg-black/5 flex items-center justify-center font-bold text-2xl uppercase">{member.name?.[0] || '?'}</div>
                                        <div>
                                            <h4 className="text-xl font-bold">{member.name}</h4>
                                            <p className="text-[10px] text-black/40 uppercase tracking-widest font-bold">{member.role}</p>
                                        </div>
                                        <div className="pt-4 border-t border-black/5 flex items-center justify-between text-[10px] font-bold uppercase tracking-widest">
                                            <span>Status</span>
                                            <span className={member.is_active ? "text-green-500" : "text-red-500"}>{member.is_active ? 'Online' : 'Offline'}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <AnimatePresence>
                                {isAddStaffOpen && (
                                    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-6">
                                        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="bg-white w-full max-w-md rounded-[2.5rem] p-10 shadow-2xl relative">
                                            <button onClick={() => setIsAddStaffOpen(false)} className="absolute top-8 right-8 text-black/20 hover:text-black transition-colors"><XCircle size={24} /></button>
                                            <h4 className="text-2xl font-bold tracking-tighter mb-8 text-center uppercase">Nuovo Staff</h4>
                                            <form onSubmit={handleAddStaff} className="space-y-6">
                                                <input required type="text" placeholder="Nome Completo" value={newStaff.name} onChange={e => setNewStaff({ ...newStaff, name: e.target.value })} className="w-full bg-black/5 border-none p-4 rounded-xl outline-none" />
                                                <input required type="text" placeholder="Ruolo" value={newStaff.role} onChange={e => setNewStaff({ ...newStaff, role: e.target.value })} className="w-full bg-black/5 border-none p-4 rounded-xl outline-none" />
                                                <button type="submit" className="w-full bg-black text-white py-4 rounded-2xl font-bold transition-all shadow-xl shadow-black/10">Includi nel Team</button>
                                            </form>
                                        </motion.div>
                                    </div>
                                )}
                            </AnimatePresence>
                        </motion.div>
                    )}

                    {/* ── SETTINGS ── */}
                    {view === 'settings' && (
                        <motion.div key="settings" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-12">
                            <div className="bg-white rounded-[2.5rem] border border-black/5 p-10 shadow-sm">
                                <h3 className="text-xl font-bold mb-8">Configurazione Sistema</h3>
                                <div className="space-y-6">
                                    <div className="flex justify-between items-center p-6 bg-black/5 rounded-2xl">
                                        <div>
                                            <div className="font-bold">Sync Mode</div>
                                            <div className="text-xs text-black/40">Aggiornamenti real-time via Supabase</div>
                                        </div>
                                        <div className="w-12 h-6 bg-green-500 rounded-full cursor-pointer p-1">
                                            <div className="w-4 h-4 bg-white rounded-full ml-auto"></div>
                                        </div>
                                    </div>
                                    <div className="flex justify-between items-center p-6 bg-black/5 rounded-2xl opacity-50">
                                        <div>
                                            <div className="font-bold">SMS Automatici</div>
                                            <div className="text-xs text-black/40">Invia promemoria 24h prima dell'appuntamento</div>
                                        </div>
                                        <div className="w-12 h-6 bg-black/20 rounded-full cursor-not-allowed p-1">
                                            <div className="w-4 h-4 bg-white rounded-full"></div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="bg-black text-white rounded-[2.5rem] p-10">
                                    <h4 className="text-sm font-bold uppercase tracking-widest text-white/40 mb-6">Database Health</h4>
                                    <div className="space-y-4">
                                        <div className="flex justify-between text-xs"><span>Tabelle</span><span className="font-mono">{services.length + staff.length + bookings.length} records</span></div>
                                        <div className="flex justify-between text-xs"><span>Prenotazioni</span><span className="font-mono">{bookings.length}</span></div>
                                        <div className="flex justify-between text-xs"><span>SSL</span><span className="text-green-500">Attivo</span></div>
                                    </div>
                                </div>
                                <div className="bg-white rounded-[2.5rem] border border-black/5 p-10 flex flex-col justify-center items-center text-center">
                                    <div className="w-16 h-16 bg-black/5 rounded-2xl flex items-center justify-center mb-4">
                                        <Settings size={24} className="animate-spin-slow" />
                                    </div>
                                    <div className="text-lg font-bold">Hair Love Admin v2.0</div>
                                    <div className="text-[10px] font-bold uppercase tracking-widest text-black/20 mt-2">Sprint 1 — Secured</div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </main>
        </div>
    );
};
