import React, { useState, useEffect } from 'react';
import { Search, Phone, History, User, DollarSign, RefreshCw, X, ArrowUpRight, Calendar, CreditCard, IdCard } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { bookingsAPI } from '../../services/api';
import './ReceptionGuests.css';

const ReceptionGuests = () => {
    const [guests, setGuests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [selectedGuest, setSelectedGuest] = useState(null);

    const fetchGuestsData = async () => {
        try {
            setLoading(true);
            setError('');
            const allBookings = await bookingsAPI.getAllBookings();
            const guestMap = new Map();

            allBookings.forEach(booking => {
                const phone = (booking.guestPhone || '').trim();
                const name = (booking.guestName || '').trim().toLowerCase();
                const key = `${name}_${phone}`;

                if (!guestMap.has(key)) {
                    guestMap.set(key, {
                        name: booking.guestName,
                        phone: booking.guestPhone,
                        idProof: booking.guestIdNumber || 'N/A',
                        bookings: [booking],
                        visits: 1,
                        totalSpent: booking.paidAmount || 0,
                        lastVisit: booking.checkOut
                    });
                } else {
                    const guest = guestMap.get(key);
                    guest.bookings.push(booking);
                    guest.visits += 1;
                    guest.totalSpent += (booking.paidAmount || 0);
                    if (new Date(booking.checkOut) > new Date(guest.lastVisit)) {
                        guest.lastVisit = booking.checkOut;
                    }
                }
            });

            setGuests(Array.from(guestMap.values()));
        } catch (err) {
            console.error('Error fetching guests:', err);
            setError('Failed to load guests data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchGuestsData();
    }, []);

    const filteredGuests = guests.filter(guest =>
        guest.phone.includes(searchTerm) ||
        guest.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleViewHistory = (guest) => {
        setSelectedGuest(guest);
        setShowHistoryModal(true);
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.05 } }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: { y: 0, opacity: 1 }
    };

    return (
        <div className="guests-container-v2">
            <motion.div
                className="guests-header-v2"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
            >
                <div>
                    <h1>Guest Database</h1>
                    <p style={{ color: '#64748b', fontWeight: 500 }}>Management of permanent and recurring guests</p>
                </div>
                <motion.button
                    whileHover={{ rotate: 180 }}
                    transition={{ duration: 0.5 }}
                    onClick={fetchGuestsData}
                    className="btn-refresh-v2"
                    style={{ background: 'white', border: '1px solid #e2e8f0', padding: '0.75rem', borderRadius: '14px', cursor: 'pointer', display: 'flex' }}
                >
                    <RefreshCw size={20} className={loading ? 'spin' : ''} />
                </motion.button>
            </motion.div>

            <motion.div
                className="search-card-v2"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
            >
                <div className="search-input-wrapper-v2">
                    <Search className="search-icon-v2" size={20} />
                    <input
                        type="text"
                        placeholder="Search guests by name or phone..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input-v2"
                    />
                </div>
                <div className="guest-stats-summary-v2">
                    <div className="stat-item-minimal-v2">
                        <span>Database Size</span>
                        <strong>{guests.length}</strong>
                    </div>
                    <div className="stat-item-minimal-v2">
                        <span>Total Revenue</span>
                        <strong style={{ color: '#10b981' }}>PKR {guests.reduce((sum, g) => sum + g.totalSpent, 0).toLocaleString()}</strong>
                    </div>
                </div>
            </motion.div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '5rem' }}>
                    <RefreshCw size={40} className="spin" style={{ color: '#6366f1', margin: '0 auto 1.5rem' }} />
                    <p style={{ color: '#64748b', fontWeight: 600 }}>Syncing guest records...</p>
                </div>
            ) : (
                <motion.div
                    className="guests-grid-v2"
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                >
                    <AnimatePresence mode="popLayout">
                        {filteredGuests.map((guest, index) => (
                            <motion.div
                                key={`${guest.name}_${guest.phone}`}
                                className="guest-card-v2"
                                variants={itemVariants}
                                layout
                                onClick={() => handleViewHistory(guest)}
                            >
                                <div className="guest-avatar-v2">
                                    <User size={28} strokeWidth={2.5} />
                                </div>
                                <div className="guest-main-v2">
                                    <h3>{guest.name}</h3>
                                    <div className="guest-contact-v2">
                                        <Phone size={14} /> {guest.phone}
                                    </div>
                                    <div className="guest-meta-v2">
                                        <div className="meta-item-v2">
                                            <span>Identity Proof</span>
                                            <p>{guest.idProof}</p>
                                        </div>
                                        <div className="meta-item-v2">
                                            <span>Last Visit</span>
                                            <p>{new Date(guest.lastVisit).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="guest-chips-v2">
                                    <div className="chip-v2 visits">
                                        <History size={12} /> {guest.visits}
                                    </div>
                                    <div className="chip-v2 spent">
                                        PKR {guest.totalSpent.toLocaleString()}
                                    </div>
                                </div>
                                <div style={{ position: 'absolute', bottom: '1.75rem', right: '1.75rem', color: '#cbd5e1' }}>
                                    <ArrowUpRight size={18} />
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </motion.div>
            )}

            <AnimatePresence>
                {showHistoryModal && selectedGuest && (
                    <div className="modal-overlay-v2">
                        <motion.div
                            className="modal-content-v2"
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                        >
                            <div className="modal-header-v2">
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <div className="guest-avatar-v2" style={{ width: '48px', height: '48px' }}>
                                        <User size={20} />
                                    </div>
                                    <div>
                                        <h2>{selectedGuest.name}</h2>
                                        <p style={{ color: '#64748b', fontSize: '0.85rem', fontWeight: 600 }}>Record details & history</p>
                                    </div>
                                </div>
                                <button className="btn-close-v2" onClick={() => setShowHistoryModal(false)}>
                                    <X size={20} />
                                </button>
                            </div>
                            <div className="modal-body-v2">
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', marginBottom: '2.5rem' }}>
                                    <div className="stat-card-minimal" style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '20px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#6366f1', marginBottom: '0.5rem' }}>
                                            <History size={16} /> <span style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase' }}>Visits</span>
                                        </div>
                                        <strong style={{ fontSize: '1.5rem', color: '#1e293b' }}>{selectedGuest.visits}</strong>
                                    </div>
                                    <div className="stat-card-minimal" style={{ background: '#f0fdf4', padding: '1.5rem', borderRadius: '20px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#10b981', marginBottom: '0.5rem' }}>
                                            <CreditCard size={16} /> <span style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase' }}>Spent</span>
                                        </div>
                                        <strong style={{ fontSize: '1.5rem', color: '#1e293b' }}>PKR {selectedGuest.totalSpent.toLocaleString()}</strong>
                                    </div>
                                    <div className="stat-card-minimal" style={{ background: '#fff7ed', padding: '1.5rem', borderRadius: '20px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#f59e0b', marginBottom: '0.5rem' }}>
                                            <IdCard size={16} /> <span style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase' }}>ID Proof</span>
                                        </div>
                                        <strong style={{ fontSize: '1.25rem', color: '#1e293b' }}>{selectedGuest.idProof}</strong>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1.5rem' }}>
                                    <h3 style={{ fontSize: '1.125rem', fontWeight: 800, color: '#1e293b' }}>Stay History</h3>
                                    <button
                                        onClick={() => window.print()}
                                        style={{ background: '#1e293b', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '10px', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer' }}
                                    >
                                        Export History
                                    </button>
                                </div>

                                <div style={{ border: '1px solid #f1f5f9', borderRadius: '20px', overflow: 'hidden' }}>
                                    <table className="history-table-v2">
                                        <thead>
                                            <tr>
                                                <th>Ref ID</th>
                                                <th>Room</th>
                                                <th>Interval</th>
                                                <th style={{ textAlign: 'right' }}>Revenue</th>
                                                <th>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {selectedGuest.bookings.map((booking, idx) => (
                                                <tr key={idx}>
                                                    <td style={{ color: '#6366f1', fontVariantNumeric: 'tabular-nums' }}>#{booking._id.slice(-6).toUpperCase()}</td>
                                                    <td><span className="room-pill-v2">{booking.room?.name || 'N/A'}</span></td>
                                                    <td style={{ fontSize: '0.85rem' }}>
                                                        {new Date(booking.checkIn).toLocaleDateString()} - {new Date(booking.checkOut).toLocaleDateString()}
                                                    </td>
                                                    <td style={{ textAlign: 'right', fontWeight: 700 }}>PKR {booking.paidAmount?.toLocaleString() || '0'}</td>
                                                    <td>
                                                        <span className={`status-pill-v2 ${booking.paymentStatus === 'paid' ? 'paid' : 'pending'}`}>
                                                            {booking.paymentStatus === 'paid' ? 'Settled' : booking.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ReceptionGuests;
