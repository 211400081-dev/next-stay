import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeftRight, LogIn, LogOut, AlertOctagon, AlertCircle, Clock, Wrench, Home, RefreshCw, Bell, CheckCircle, Navigation, Edit3 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { bookingsAPI, checkoutAPI, roomsAPI, notificationsAPI, settingsAPI } from '../../services/api';
import { calculateRefund } from '../../utils/bookingUtils';
import { getKarachiNow, getKarachiTodayISO, formatToPKT } from '../../utils/dateUtils';
import './ReceptionDashboard.css';

const ReceptionDashboard = () => {
    const navigate = useNavigate();
    const [bookings, setBookings] = useState([]);
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [notifications, setNotifications] = useState([]);
    const [settings, setSettings] = useState(null);
    const [lastAvailableRooms, setLastAvailableRooms] = useState([]);

    // Search and Filter State
    const [arrivalSearch, setArrivalSearch] = useState('');
    const [departureSearch, setDepartureSearch] = useState('');
    const [arrivalFilter, setArrivalFilter] = useState('All'); // All, Paid, Pending
    const [editingGuest, setEditingGuest] = useState(null); // Guest being edited
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);

    // Fetch bookings and rooms from MongoDB
    const fetchBookings = async () => {
        try {
            setLoading(true);
            setError('');
            const [bookingsData, roomsData] = await Promise.all([
                bookingsAPI.getAllBookings(),
                roomsAPI.getAllRooms()
            ]);
            setBookings(bookingsData);

            // Check for newly available rooms (notifications)
            const availableRooms = roomsData.filter(r => r.status === 'Available');
            if (lastAvailableRooms.length > 0) {
                const newlyAvailable = availableRooms.filter(newRoom =>
                    !lastAvailableRooms.some(oldRoom =>
                        oldRoom._id === newRoom._id && oldRoom.status === 'Available'
                    )
                );

                if (newlyAvailable.length > 0) {
                    const newNotifications = newlyAvailable.map(room => ({
                        id: Date.now() + Math.random(),
                        type: 'room-available',
                        message: `✅ Room ${room.name} is now available and ready for booking`,
                        roomName: room.name,
                        timestamp: new Date()
                    }));
                    setNotifications(prev => [...newNotifications, ...prev].slice(0, 10)); // Keep last 10
                }
            }
            setLastAvailableRooms(roomsData);
            setRooms(roomsData);
        } catch (err) {
            console.error('Error fetching data:', err);
            setError('Failed to load data');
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

        // Auto-refresh every 30 seconds for real-time updates
        const interval = setInterval(fetchBookings, 30000);
        return () => clearInterval(interval);
    }, []);

    // Helper to get Karachi date in YYYY-MM-DD format
    const todayDateLocal = getKarachiTodayISO();

    // Tomorrow for buffer (Karachi time)
    const tomorrow = getKarachiNow();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowDateLocal = tomorrow.toISOString().split('T')[0];

    // Filter arrivals (check-in today OR tomorrow, status confirmed or pending)
    const arrivals = bookings.filter(b => {
        const checkInDate = new Date(b.checkIn).toISOString().split('T')[0];
        const matchesDate = (checkInDate === todayDateLocal || checkInDate === tomorrowDateLocal);
        const matchesStatus = (b.status === 'confirmed' || b.status === 'pending');
        const matchesSearch = b.guestName.toLowerCase().includes(arrivalSearch.toLowerCase());
        const matchesFilter = arrivalFilter === 'All' ||
            (arrivalFilter === 'Paid' && b.paymentStatus === 'paid') ||
            (arrivalFilter === 'Pending' && b.paymentStatus === 'pending');

        return matchesDate && matchesStatus && matchesSearch && matchesFilter;
    });

    // Filter departures (check-out today OR tomorrow, status confirmed or completed)
    const departures = bookings.filter(b => {
        const checkOutDate = new Date(b.checkOut).toISOString().split('T')[0];
        const matchesDate = (checkOutDate === todayDateLocal || checkOutDate === tomorrowDateLocal);
        const matchesStatus = (b.status === 'confirmed' || b.status === 'completed');
        const matchesSearch = b.guestName.toLowerCase().includes(departureSearch.toLowerCase());

        return matchesDate && matchesStatus && matchesSearch;
    });

    // List of alerts (Calculated for the alerts section)
    const pendingPayments = bookings.filter(b =>
        b.paymentStatus === 'pending' && b.status === 'confirmed'
    );

    const lateCheckouts = bookings.filter(b => {
        const checkOutDate = new Date(b.checkOut).toISOString().split('T')[0];
        return checkOutDate < todayDateLocal && b.status === 'confirmed';
    });

    // Pending confirmations (user bookings awaiting approval)
    const pendingConfirmations = bookings.filter(b => b.status === 'pending');

    const handleCheckIn = async (booking) => {
        if (window.confirm(`Verify ID? Proceed to Check-In for ${booking.guestName}?`)) {
            try {
                await bookingsAPI.updateBookingStatus(booking._id, 'confirmed');
                alert(`Guest ${booking.guestName} Checked-In Successfully! Room ${booking.room?.name} allocated.`);
                fetchBookings(); // Refresh data
            } catch (err) {
                console.error('Error checking in:', err);
                alert('Failed to check-in guest');
            }
        }
    };

    const handleCheckOut = async (booking) => {
        if (booking.paymentStatus === 'pending') {
            if (window.confirm('⚠️ Bill is Pending! Redirect to Billing Screen to settle amount?')) {
                navigate('/Receptionist/billing');
            }
        } else {
            if (window.confirm(`Confirm Check-Out for ${booking.guestName}?\n\nRoom ${booking.room?.name} will be marked as Dirty for housekeeping.`)) {
                try {
                    await checkoutAPI.checkoutBooking(booking._id);
                    alert(`✅ Checkout successful!\nGuest ${booking.guestName} checked out.\nRoom ${booking.room?.name} marked as Dirty for housekeeping.`);
                    await fetchBookings(); // Refresh data
                } catch (err) {
                    console.error('Error during checkout:', err);
                    alert('Failed to checkout guest. Please try again.');
                }
            }
        }
    };

    const dismissNotification = (id) => {
        setNotifications(prev => prev.filter(n => n.id !== id));
    };

    const handleConfirmBooking = async (booking) => {
        if (window.confirm(`Confirm booking for ${booking.guestName}?`)) {
            try {
                await bookingsAPI.updateBookingStatus(booking._id, 'confirmed');
                let message = `Booking confirmed for ${booking.guestName}!`;
                if (booking.paymentMethod === 'hotel') {
                    const holdLimit = settings?.payAtHotelLimit || 5;
                    message += `\n\n⚠️ IMPORTANT: Please inform the guest that for Pay-at-Hotel, they must pay within ${holdLimit} hours or the booking will be automatically cancelled.`;
                }
                alert(message);
                fetchBookings(); // Refresh data
            } catch (err) {
                console.error('Error confirming booking:', err);
                alert('Failed to confirm booking');
            }
        }
    };

    const handleRejectBooking = async (booking) => {
        const refundDetails = calculateRefund(booking, settings);
        let confirmMsg = `Are you sure you want to reject/cancel the booking for ${booking.guestName}?`;

        if (refundDetails && booking.paymentStatus === 'paid') {
            confirmMsg += `\n\nRefund Policy Applies:`;
            confirmMsg += `\n${refundDetails.message}`;
            if (refundDetails.deductionAmount > 0) {
                confirmMsg += `\n\nDeduction: ${settings?.currency || 'PKR'} ${refundDetails.deductionAmount.toFixed(2)}`;
                confirmMsg += `\nRefund: ${settings?.currency || 'PKR'} ${refundDetails.refundAmount.toFixed(2)}`;
            }
        }

        if (window.confirm(confirmMsg)) {
            try {
                await bookingsAPI.updateBookingStatus(booking._id, 'cancelled');
                alert(`Booking rejected for ${booking.guestName}`);
                fetchBookings(); // Refresh data
            } catch (err) {
                console.error('Error rejecting booking:', err);
                alert('Failed to reject booking');
            }
        }
    }; // Added missing closing brace

    const handleMarkAsRead = async (id) => {
        try {
            await notificationsAPI.markAsRead(id);
            setBackendNotifs(prev => prev.filter(n => n._id !== id));
        } catch (err) {
            console.error('Error marking notification as read:', err);
        }
    };

    const handleUpdateGuestDetails = async (bookingId, details) => {
        try {
            await bookingsAPI.updateGuestDetails(bookingId, details);
            alert('Guest details updated successfully!');
            setIsEditModalOpen(false);
            setEditingGuest(null);
            fetchBookings();
        } catch (err) {
            console.error('Error updating guest details:', err);
            alert(err.response?.data?.message || 'Failed to update guest details');
        }
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.05
            }
        }
    };

    const itemVariants = {
        hidden: { y: 10, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1,
            transition: { type: 'spring', stiffness: 300, damping: 24 }
        }
    };

    return (
        <div className="reception-dashboard">
            {/* Header - Stays visible, animates once */}
            <motion.div
                className="reception-header"
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5 }}
            >
                <div className="header-content">
                    <div className="header-title-section">
                        <h1>Reception Dashboard</h1>
                        <p>Manage check-ins, check-outs, and guest services</p>
                    </div>
                </div>
                <div className="header-actions">
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={fetchBookings}
                        disabled={loading}
                        className="btn-refresh"
                    >
                        <RefreshCw size={16} className={loading ? 'spin' : ''} />
                        Refresh
                    </motion.button>
                </div>
            </motion.div>

            <AnimatePresence mode="wait">
                {loading ? (
                    <motion.div
                        key="loading"
                        className="loading-container"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        <RefreshCw size={32} className="spin" style={{ margin: '0 auto 1rem', display: 'block' }} />
                        <p>Loading dashboard...</p>
                    </motion.div>
                ) : (
                    <motion.div
                        key="content"
                        initial="hidden"
                        animate="visible"
                        variants={containerVariants}
                    >
                        {error && (
                            <motion.div className="error-message" variants={itemVariants}>
                                {error}
                            </motion.div>
                        )}

                        {/* Status Overview Cards */}
                        <motion.div className="status-overview-grid" variants={containerVariants}>
                            {[
                                { label: 'Available', value: rooms.filter(r => r.status === 'Available').length, icon: Home, type: 'available' },
                                { label: 'Booked', value: rooms.filter(r => r.status === 'Booked').length, icon: Clock, type: 'booked' },
                                { label: 'Occupied', value: rooms.filter(r => r.status === 'Occupied').length, icon: LogIn, type: 'occupied' },
                                { label: 'Dirty', value: rooms.filter(r => r.status === 'Dirty').length, icon: RefreshCw, type: 'dirty' },
                                { label: 'Cleaning', value: rooms.filter(r => r.status === 'In Progress').length, icon: Clock, type: 'in-progress', pulse: true },
                                { label: 'Maintenance', value: rooms.filter(r => r.status === 'Maintenance').length, icon: Wrench, type: 'maintenance' }
                            ].map((stat) => (
                                <motion.div
                                    key={stat.label}
                                    className={`status-stat-card ${stat.type}`}
                                    variants={itemVariants}
                                    whileHover={{ y: -5, boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                                >
                                    <div className="stat-icon-container">
                                        <stat.icon size={24} className={stat.pulse ? 'pulse' : ''} />
                                    </div>
                                    <div className="stat-info">
                                        <span className="stat-value">{stat.value}</span>
                                        <span className="stat-label">{stat.label}</span>
                                    </div>
                                </motion.div>
                            ))}
                        </motion.div>

                        <motion.div className="reception-grid" variants={itemVariants}>
                            {/* Left Column */}
                            <motion.div className="reception-column" variants={itemVariants}>
                                {/* Expected Arrivals */}
                                <div className="dashboard-card arrivals-card">
                                    <div className="card-header" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '1rem' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <div className="header-icon-title">
                                                <LogIn size={20} />
                                                <h2>Expected Arrivals</h2>
                                            </div>
                                            <span className="badge-count">{arrivals.length}</span>
                                        </div>

                                        {/* Search and Filters */}
                                        <div className="card-controls" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                            <input
                                                type="text"
                                                placeholder="Search guest name..."
                                                className="search-input"
                                                value={arrivalSearch}
                                                onChange={(e) => setArrivalSearch(e.target.value)}
                                                style={{ padding: '0.6rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0', fontSize: '0.85rem' }}
                                            />
                                            <div className="filter-tabs" style={{ display: 'flex', gap: '0.5rem' }}>
                                                {['All', 'Paid', 'Pending'].map(f => (
                                                    <button
                                                        key={f}
                                                        className={`filter-tab-mini ${arrivalFilter === f ? 'active' : ''}`}
                                                        onClick={() => setArrivalFilter(f)}
                                                        style={{
                                                            padding: '0.3rem 0.75rem',
                                                            borderRadius: '0.4rem',
                                                            fontSize: '0.75rem',
                                                            border: '1px solid #e2e8f0',
                                                            background: arrivalFilter === f ? '#6366f1' : 'white',
                                                            color: arrivalFilter === f ? 'white' : '#64748b',
                                                            cursor: 'pointer',
                                                            fontWeight: '600'
                                                        }}
                                                    >
                                                        {f}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="card-content scrollable">
                                        <AnimatePresence>
                                            {arrivals.length === 0 ? (
                                                <motion.p
                                                    key="empty-arrivals"
                                                    initial={{ opacity: 0 }}
                                                    animate={{ opacity: 1 }}
                                                    className="empty-message"
                                                >
                                                    No arrivals today
                                                </motion.p>
                                            ) : (
                                                arrivals.map(guest => (
                                                    <motion.div
                                                        key={guest._id}
                                                        className="guest-item guest-item-vertical"
                                                        layout
                                                        initial={{ opacity: 0, x: -10 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        exit={{ opacity: 0, x: 10 }}
                                                    >
                                                        <div className="guest-details">
                                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                                                <h3>{guest.guestName}</h3>
                                                                <span className={`status-badge-mini ${guest.paymentStatus === 'paid' ? 'paid' : 'pending'}`} style={{ fontSize: '0.65rem' }}>
                                                                    {guest.paymentStatus === 'paid' ? 'Paid' : 'Pay at Hotel'}
                                                                </span>
                                                            </div>
                                                            <div className="guest-meta">
                                                                <span>{guest.room?.type || 'N/A'}</span>
                                                                <span className="separator">•</span>
                                                                <span className="token">{guest._id.slice(-6).toUpperCase()}</span>
                                                            </div>
                                                            <div className="guest-info-row">
                                                                <CalendarInfo guest={guest} />
                                                            </div>
                                                            <div className="arrival-meta">
                                                                <Clock size={14} />
                                                                <span>{guest.arrivalTime || 'Standard (2:00 PM)'}</span>
                                                            </div>
                                                            {guest.specialRequests && (
                                                                <div className="special-requests">
                                                                    <span className="request-icon">✨</span>
                                                                    <p>{guest.specialRequests}</p>
                                                                </div>
                                                            )}
                                                            <button
                                                                className="btn-edit-details"
                                                                onClick={() => {
                                                                    setEditingGuest(guest);
                                                                    setIsEditModalOpen(true);
                                                                }}
                                                                style={{ marginTop: '1rem' }}
                                                            >
                                                                <Edit3 size={14} />
                                                                Verify / Edit Details
                                                            </button>
                                                        </div>
                                                        <motion.button
                                                            whileHover={{ scale: 1.02 }}
                                                            whileTap={{ scale: 0.98 }}
                                                            className="btn-action btn-checkin"
                                                            onClick={() => handleCheckIn(guest)}
                                                        >
                                                            Check-In
                                                        </motion.button>
                                                    </motion.div>
                                                ))
                                            )}
                                        </AnimatePresence>
                                    </div>
                                </div>

                                {/* Pending Confirmations - Moved here */}
                                <AnimatePresence>
                                    {pendingConfirmations.length > 0 && (
                                        <motion.div
                                            key="confirmations-card"
                                            className="dashboard-card pending-confirmations-card"
                                            initial={{ opacity: 0, scale: 0.95 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            exit={{ opacity: 0, scale: 0.95 }}
                                        >
                                            <div className="card-header">
                                                <div className="header-icon-title">
                                                    <Bell size={20} />
                                                    <h2>Requests</h2>
                                                </div>
                                                <span className="badge-count">{pendingConfirmations.length}</span>
                                            </div>
                                            <div className="card-content scrollable">
                                                {pendingConfirmations.map(booking => (
                                                    <motion.div
                                                        key={booking._id}
                                                        className="guest-item guest-item-vertical highlight"
                                                        layout
                                                    >
                                                        <div className="guest-details">
                                                            <h3>{booking.guestName}</h3>
                                                            <p className="room-info">{booking.room?.name || 'N/A'} • {booking.room?.type || 'N/A'}</p>
                                                            <div className="contact-info">
                                                                <span>📞 {booking.guestPhone}</span>
                                                            </div>
                                                            <div className="duration-info">
                                                                {formatToPKT(booking.checkIn)} - {formatToPKT(booking.checkOut)}
                                                            </div>
                                                        </div>
                                                        <div className="guest-actions-row">
                                                            <motion.button
                                                                whileHover={{ scale: 1.02 }}
                                                                whileTap={{ scale: 0.98 }}
                                                                className="btn-action btn-confirm"
                                                                onClick={() => handleConfirmBooking(booking)}
                                                            >
                                                                Confirm
                                                            </motion.button>
                                                            <motion.button
                                                                whileHover={{ scale: 1.02 }}
                                                                whileTap={{ scale: 0.98 }}
                                                                className="btn-action btn-reject"
                                                                onClick={() => handleRejectBooking(booking)}
                                                            >
                                                                Reject
                                                            </motion.button>
                                                        </div>
                                                    </motion.div>
                                                ))}
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </motion.div>

                            {/* Right Column */}
                            <motion.div className="reception-column" variants={itemVariants}>
                                {/* Expected Departures - Moved here */}
                                <div className="dashboard-card departures-card">
                                    <div className="card-header" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '1rem' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <div className="header-icon-title">
                                                <LogOut size={20} />
                                                <h2>Expected Departures</h2>
                                            </div>
                                            <span className="badge-count">{departures.length}</span>
                                        </div>
                                        <input
                                            type="text"
                                            placeholder="Search guest name..."
                                            className="search-input"
                                            value={departureSearch}
                                            onChange={(e) => setDepartureSearch(e.target.value)}
                                            style={{ padding: '0.6rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0', fontSize: '0.85rem' }}
                                        />
                                    </div>
                                    <div className="card-content scrollable">
                                        <AnimatePresence>
                                            {departures.length === 0 ? (
                                                <motion.p
                                                    key="empty-departures"
                                                    initial={{ opacity: 0 }}
                                                    animate={{ opacity: 1 }}
                                                    className="empty-message"
                                                >
                                                    No departures today
                                                </motion.p>
                                            ) : (
                                                departures.map(guest => (
                                                    <motion.div
                                                        key={guest._id}
                                                        className="guest-item guest-item-vertical"
                                                        layout
                                                        initial={{ opacity: 0, x: -10 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        exit={{ opacity: 0, x: 10 }}
                                                    >
                                                        <div className="guest-details">
                                                            <h3>{guest.guestName}</h3>
                                                            <div className="guest-meta">
                                                                <span>Room {guest.room?.name || 'N/A'}</span>
                                                                <span className="separator">•</span>
                                                                <span className={`status-badge-mini ${guest.paymentStatus === 'paid' ? 'paid' : 'pending'}`}>
                                                                    {guest.paymentStatus === 'paid' ? 'Paid' : 'Pending'}
                                                                </span>
                                                            </div>
                                                            <div className="guest-info-row secondary">
                                                                <LogOut size={14} />
                                                                <span>Due: {formatToPKT(guest.checkOut)}</span>
                                                            </div>
                                                        </div>
                                                        <motion.button
                                                            whileHover={{ scale: 1.02 }}
                                                            whileTap={{ scale: 0.98 }}
                                                            className="btn-action btn-checkout"
                                                            onClick={() => handleCheckOut(guest)}
                                                        >
                                                            Check-Out
                                                        </motion.button>
                                                    </motion.div>
                                                ))
                                            )}
                                        </AnimatePresence>
                                    </div>
                                </div>

                                {/* Alerts & Notifications */}
                                <div className="dashboard-card alerts-card">
                                    <div className="card-header">
                                        <div className="header-icon-title">
                                            <Bell size={20} />
                                            <h2>Alerts & Feed</h2>
                                        </div>
                                        <button
                                            onClick={() => navigate('/Receptionist/notifications')}
                                            className="btn-text-action"
                                        >
                                            View All
                                        </button>
                                    </div>
                                    <div className="card-content scrollable">
                                        <AnimatePresence mode="popLayout">
                                            {/* Room Available Notifications */}
                                            {notifications.map(notif => (
                                                <motion.div
                                                    key={notif.id}
                                                    className="alert-item alert-item-success"
                                                    initial={{ opacity: 0, height: 0 }}
                                                    animate={{ opacity: 1, height: 'auto' }}
                                                    exit={{ opacity: 0, height: 0 }}
                                                >
                                                    <div className="alert-body">
                                                        <CheckCircle size={16} className="text-success" />
                                                        <div className="alert-content">
                                                            <p><strong>{notif.message}</strong></p>
                                                            <span className="alert-timestamp">{formatToPKT(notif.timestamp, true)}</span>
                                                        </div>
                                                    </div>
                                                    <button
                                                        onClick={() => dismissNotification(notif.id)}
                                                        className="alert-dismiss-btn"
                                                    >
                                                        ×
                                                    </button>
                                                </motion.div>
                                            ))}

                                            {/* Pending Payments */}
                                            {pendingPayments.map(booking => (
                                                <motion.div
                                                    key={`pay-${booking._id}`}
                                                    className="alert-item warning"
                                                    layout
                                                >
                                                    <div className="alert-body">
                                                        <AlertCircle size={16} />
                                                        <div className="alert-content">
                                                            <p><strong>Payment Due: {booking.guestName}</strong></p>
                                                            <p className="alert-sub">Room {booking.room?.name || 'N/A'} • PKR {booking.totalPrice}</p>
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            ))}

                                            {/* Late Checkouts */}
                                            {lateCheckouts.map(booking => (
                                                <motion.div
                                                    key={`late-${booking._id}`}
                                                    className="alert-item danger"
                                                    layout
                                                >
                                                    <div className="alert-body">
                                                        <Clock size={16} />
                                                        <div className="alert-content">
                                                            <p><strong>Overdue: {booking.guestName}</strong></p>
                                                            <p className="alert-sub">Room {booking.room?.name || 'N/A'} • Due: {formatToPKT(booking.checkOut)}</p>
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            ))}

                                            {notifications.length === 0 && pendingPayments.length === 0 && lateCheckouts.length === 0 && (
                                                <p className="empty-message">No active alerts</p>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                </div>
                            </motion.div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Edit Guest details Modal */}
            <AnimatePresence>
                {isEditModalOpen && (
                    <EditGuestModal
                        guest={editingGuest}
                        onClose={() => setIsEditModalOpen(false)}
                        onSave={handleUpdateGuestDetails}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};

const EditGuestModal = ({ guest, onClose, onSave }) => {
    const [formData, setFormData] = useState({
        guestName: guest.guestName || '',
        guestPhone: guest.guestPhone || '',
        guestIdNumber: guest.guestIdNumber || ''
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(guest._id, formData);
    };

    return (
        <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
        >
            <motion.div
                className="modal-content"
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                onClick={e => e.stopPropagation()}
            >
                <h2>Verify Guest ID</h2>
                <p>Ensure guest details match their physical ID card.</p>

                <form className="modal-form" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Guest Full Name</label>
                        <input
                            type="text"
                            required
                            value={formData.guestName}
                            onChange={e => setFormData({ ...formData, guestName: e.target.value })}
                            placeholder="Full Name"
                        />
                    </div>
                    <div className="form-group">
                        <label>Phone Number (11 Digits)</label>
                        <input
                            type="text"
                            required
                            pattern="\d{11}"
                            title="Phone number must be exactly 11 digits"
                            value={formData.guestPhone}
                            onChange={e => setFormData({ ...formData, guestPhone: e.target.value })}
                            placeholder="03XXXXXXXXX"
                        />
                    </div>
                    <div className="form-group">
                        <label>CNIC / ID Number (13 Digits)</label>
                        <input
                            type="text"
                            required
                            pattern="\d{13}"
                            title="CNIC must be exactly 13 digits"
                            value={formData.guestIdNumber}
                            onChange={e => setFormData({ ...formData, guestIdNumber: e.target.value })}
                            placeholder="Enter 13-digit CNIC"
                        />
                    </div>

                    <div className="modal-actions">
                        <button type="button" className="btn-action btn-cancel" onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="btn-action btn-save">
                            Save Changes
                        </button>
                    </div>
                </form>
            </motion.div>
        </motion.div>
    );
};

const CalendarInfo = ({ guest }) => (
    <div className="calendar-info">
        <Home size={14} />
        <span>In: {formatToPKT(guest.checkIn)}</span>
    </div>
);

export default ReceptionDashboard;
