import React, { useState, useEffect } from 'react';
import { Search, Filter, XCircle, CheckCircle, RefreshCw, ClipboardList, Phone, User, Home, Calendar, Users, DollarSign, Clock, MessageSquare } from 'lucide-react';
import { bookingsAPI, settingsAPI } from '../../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { calculateRefund } from '../../utils/bookingUtils';

const AdminBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [settings, setSettings] = useState(null);

    const fetchBookings = async () => {
        try {
            setLoading(true);
            setError('');
            const data = await bookingsAPI.getAllBookings();
            setBookings(data || []);
        } catch (err) {
            console.error('Error fetching bookings:', err);
            setError('Failed to load guest reservations. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookings();
        const fetchSettings = async () => {
            try {
                const data = await settingsAPI.getSettings();
                setSettings(data);
            } catch (err) {
                console.error('Error fetching settings:', err);
            }
        };
        fetchSettings();
    }, []);

    const handleStatusUpdate = async (id, newStatus) => {
        try {
            await bookingsAPI.updateBookingStatus(id, newStatus);
            await fetchBookings();
        } catch (err) {
            console.error('Error updating status:', err);
            alert('Failed to update booking status');
        }
    };

    const handleConfirm = (id) => {
        if (window.confirm('Mark this booking as CONFIRMED?')) {
            handleStatusUpdate(id, 'confirmed');
        }
    };

    const handleCancel = (id) => {
        const booking = bookings.find(b => b._id === id);
        if (!booking) return;

        const refundDetails = calculateRefund(booking, settings);
        let confirmMsg = 'Are you sure you want to CANCEL this booking?';

        if (refundDetails) {
            confirmMsg += `\n\n${refundDetails.message}`;
            if (refundDetails.deductionAmount > 0) {
                confirmMsg += `\n\nDeduction: ${settings?.currency || 'PKR'} ${refundDetails.deductionAmount.toFixed(2)}`;
                confirmMsg += `\nRefund: ${settings?.currency || 'PKR'} ${refundDetails.refundAmount.toFixed(2)}`;
            }
        }

        if (window.confirm(confirmMsg)) {
            handleStatusUpdate(id, 'cancelled');
        }
    };

    const filteredBookings = bookings.filter(book => {
        const guestName = book.guestName || '';
        const bookingId = book._id || '';
        const roomName = book.room?.name || '';

        const matchesSearch = guestName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            bookingId.toLowerCase().includes(searchTerm.toLowerCase()) ||
            roomName.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'All' || book.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.05 }
        }
    };

    const itemVariants = {
        hidden: { y: 10, opacity: 0 },
        visible: { y: 0, opacity: 1 }
    };

    return (
        <motion.div
            className="admin-page-container"
            initial="hidden"
            animate="visible"
            variants={containerVariants}
        >
            <motion.div className="dashboard-header" variants={itemVariants}>
                <div className="dashboard-header-info">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <ClipboardList size={28} color="#6366f1" />
                        <h1>Bookings Management</h1>
                    </div>
                    <p>Track guest stays, payments, and reservation lifecycle</p>
                </div>
                <button className="refresh-btn" onClick={fetchBookings} disabled={loading}>
                    <RefreshCw size={18} className={loading ? 'spin' : ''} />
                    Refresh Feed
                </button>
            </motion.div>

            {error && (
                <motion.div className="error-alert" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                    <span>{error}</span>
                    <button onClick={fetchBookings} className="text-btn">Retry Sync</button>
                </motion.div>
            )}

            <motion.div className="table-controls" variants={itemVariants}>
                <div className="search-box" style={{ width: '400px' }}>
                    <Search size={18} color="#64748b" />
                    <input
                        type="text"
                        placeholder="Search by guest, room, or booking ID..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="filter-box" style={{ border: 'none', background: 'transparent' }}>
                    <Filter size={18} color="#64748b" />
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="premium-select"
                        style={{ padding: '0.625rem 1rem', borderRadius: '0.75rem', border: '1.5px solid #e2e8f0', background: 'white' }}
                    >
                        <option value="All">All Statuses</option>
                        <option value="pending">Pending Review</option>
                        <option value="confirmed">Confirmed Stays</option>
                        <option value="cancelled">Cancelled</option>
                        <option value="completed">Completed History</option>
                    </select>
                </div>
            </motion.div>

            <motion.div className="modern-table-card" variants={itemVariants} style={{ padding: '0' }}>
                {loading && bookings.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '5rem', color: '#64748b' }}>
                        <RefreshCw size={40} className="spin" style={{ color: '#6366f1', marginBottom: '1rem' }} />
                        <p style={{ fontWeight: '500' }}>Synchronizing reservations...</p>
                    </div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table className="modern-table">
                            <thead>
                                <tr>
                                    <th>Ref ID</th>
                                    <th>Guest Details</th>
                                    <th>Room & Stay</th>
                                    <th>Schedule</th>
                                    <th>Financials</th>
                                    <th>Arrival</th>
                                    <th>Status</th>
                                    <th style={{ textAlign: 'right' }}>Actions</th>
                                </tr>
                            </thead>
                            <AnimatePresence mode="popLayout">
                                <tbody>
                                    {filteredBookings.length === 0 ? (
                                        <tr>
                                            <td colSpan="8" style={{ textAlign: 'center', padding: '4rem', color: '#64748b' }}>
                                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                                                    <ClipboardList size={48} opacity={0.2} />
                                                    <p>No reservations matching your filter.</p>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredBookings.map((book, index) => (
                                            <motion.tr
                                                key={book._id}
                                                layout
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                exit={{ opacity: 0, scale: 0.95 }}
                                                transition={{ delay: index * 0.02 }}
                                            >
                                                <td>
                                                    <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#6366f1', background: '#eef2ff', padding: '0.25rem 0.5rem', borderRadius: '0.5rem' }}>
                                                        #{book._id.slice(-6).toUpperCase()}
                                                    </span>
                                                </td>
                                                <td>
                                                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                        <span className="font-medium" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                            <User size={14} /> {book.guestName}
                                                        </span>
                                                        <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                            <Phone size={12} /> {book.guestPhone}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                        <span style={{ fontWeight: '600', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                            <Home size={14} /> {book.room?.name || 'N/A'}
                                                        </span>
                                                        <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                            <Users size={12} /> {book.guests} Guests
                                                        </span>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div style={{ display: 'flex', flexDirection: 'column', fontSize: '0.85rem' }}>
                                                        <span style={{ color: '#059669', fontWeight: '500' }}>In: {formatDate(book.checkIn)}</span>
                                                        <span style={{ color: '#dc2626', fontWeight: '500' }}>Out: {formatDate(book.checkOut)}</span>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                        <span style={{ fontWeight: '800', color: '#111827' }}>
                                                            <span style={{ fontSize: '0.7rem', color: '#64748b', marginRight: '2px' }}>PKR</span>
                                                            {book.totalPrice?.toLocaleString()}
                                                        </span>
                                                        <span className={`premium-badge ${book.paymentStatus === 'paid' ? 'success' : 'warning'}`} style={{ fontSize: '0.65rem', padding: '0 0.4rem' }}>
                                                            {book.paymentMethod === 'hotel' ? 'Cash @ Hotel' :
                                                                book.paymentMethod === 'online' ? 'Online Paid' : 'Card'}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                                        <span style={{ fontSize: '0.85rem', fontWeight: '600', color: '#475569' }}>
                                                            <Clock size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                                                            {book.arrivalTime || 'N/A'}
                                                        </span>
                                                        {book.specialRequests && (
                                                            <MessageSquare size={14} color="#6366f1" title={book.specialRequests} style={{ cursor: 'help', marginTop: '4px' }} />
                                                        )}
                                                    </div>
                                                </td>
                                                <td>
                                                    <span className={`status-badge ${book.status.toLowerCase()}`}>
                                                        {book.status.charAt(0).toUpperCase() + book.status.slice(1)}
                                                    </span>
                                                </td>
                                                <td>
                                                    <div className="action-buttons" style={{ justifyContent: 'flex-end' }}>
                                                        {book.status === 'pending' && (
                                                            <>
                                                                <button
                                                                    className="action-btn edit"
                                                                    title="Confirm Booking"
                                                                    onClick={() => handleConfirm(book._id)}
                                                                    style={{ background: '#d1fae5', color: '#059669' }}
                                                                >
                                                                    <CheckCircle size={18} />
                                                                </button>
                                                                <button
                                                                    className="action-btn delete"
                                                                    title="Cancel Booking"
                                                                    onClick={() => handleCancel(book._id)}
                                                                >
                                                                    <XCircle size={18} />
                                                                </button>
                                                            </>
                                                        )}
                                                        {book.status === 'confirmed' && (
                                                            <button
                                                                className="action-btn delete"
                                                                title="Cancel Booking"
                                                                onClick={() => handleCancel(book._id)}
                                                            >
                                                                <XCircle size={18} />
                                                            </button>
                                                        )}
                                                        {(book.status === 'cancelled' || book.status === 'completed') && (
                                                            <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase' }}>
                                                                Finalized
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>
                                            </motion.tr>
                                        ))
                                    )}
                                </tbody>
                            </AnimatePresence>
                        </table>
                    </div>
                )}
            </motion.div>
        </motion.div>
    );
};

export default AdminBookings;
