import React, { useState, useEffect } from 'react';
import { Users, Bed, DollarSign, Calendar, TrendingUp, RefreshCw, Wrench, ChevronRight, Activity, Star } from 'lucide-react';
import { bookingsAPI, roomsAPI, dashboardAPI, notificationsAPI } from '../../services/api';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { formatToPKT } from '../../utils/dateUtils';

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [bookings, setBookings] = useState([]);
    const [rooms, setRooms] = useState([]);
    const [maintenanceRooms, setMaintenanceRooms] = useState([]);
    const [auditLogs, setAuditLogs] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [calledTechnicians, setCalledTechnicians] = useState({});
    const [error, setError] = useState('');

    const fetchData = async () => {
        try {
            if (rooms.length === 0) setLoading(true);
            setError('');
            const [bookingsData, roomsData, maintData, auditData, notifData] = await Promise.all([
                bookingsAPI.getAllBookings(),
                roomsAPI.getAllRooms(),
                dashboardAPI.getMaintenanceRooms(),
                dashboardAPI.getAuditLogs(),
                notificationsAPI.getNotifications({ role: 'admin', unreadOnly: true })
            ]);
            setBookings(bookingsData || []);
            setRooms(roomsData || []);
            setMaintenanceRooms(maintData || []);
            setAuditLogs(auditData || []);
            setNotifications(notifData || []);
        } catch (err) {
            console.error('Error fetching data:', err);
            setError('Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 10000);
        return () => clearInterval(interval);
    }, []);

    const handleResolveMaintenance = async (roomId) => {
        if (!window.confirm('Mark this issue as fixed? Room will be sent to Housekeeping for final cleaning.')) return;
        try {
            setActionLoading(true);
            await dashboardAPI.resolveMaintenance(roomId);
            const newCalled = { ...calledTechnicians };
            delete newCalled[roomId];
            setCalledTechnicians(newCalled);
            await fetchData();
        } catch (err) {
            console.error('Error resolving maintenance:', err);
            alert('Failed to resolve maintenance issue');
        } finally {
            setActionLoading(false);
        }
    };

    const handleCallTechnician = (roomId, roomName) => {
        alert(`📞 Action Checklist:\n1. Call Technician (888-HOTEL-FIX)\n2. Provide Room Number: ${roomName}`);
        setCalledTechnicians(prev => ({ ...prev, [roomId]: true }));
    };

    // Stats calculations
    const stats = {
        rooms: {
            total: rooms.length,
            available: rooms.filter(r => r.status === 'Available').length,
            booked: rooms.filter(r => r.status === 'Booked').length,
            occupied: rooms.filter(r => r.status === 'Occupied').length,
            dirty: rooms.filter(r => r.status === 'Dirty').length,
            maintenance: rooms.filter(r => r.status === 'Maintenance').length,
        },
        bookings: {
            total: bookings.length,
            pending: bookings.filter(b => b.status === 'pending').length,
            confirmed: bookings.filter(b => b.status === 'confirmed').length,
        },
        revenue: bookings
            .filter(b => b.paymentStatus === 'paid')
            .reduce((sum, b) => sum + (b.paidAmount || b.totalPrice || 0), 0),
        rating: rooms.length > 0
            ? (rooms.reduce((sum, r) => sum + (r.rating || 0), 0) / rooms.length).toFixed(1)
            : '0.0'
    };

    const recentBookings = [...bookings]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);

    const getStatusStyle = (status) => {
        const styles = {
            pending: { background: '#fef3c7', color: '#92400e' },
            confirmed: { background: '#d1fae5', color: '#065f46' },
            cancelled: { background: '#fee2e2', color: '#991b1b' },
            completed: { background: '#e0e7ff', color: '#3730a3' }
        };
        return styles[status] || { background: '#f3f4f6', color: '#374151' };
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: { y: 0, opacity: 1 }
    };

    if (loading && rooms.length === 0) {
        return (
            <div className="admin-dashboard fade-in" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
                <RefreshCw size={48} className="spin" style={{ color: '#6366f1', marginBottom: '1rem' }} />
                <p style={{ color: '#64748b', fontWeight: '500' }}>Initializing Premium Dashboard...</p>
            </div>
        );
    }

    return (
        <motion.div
            className="admin-dashboard"
            initial="hidden"
            animate="visible"
            variants={containerVariants}
        >
            {/* Top Header */}
            <motion.div className="dashboard-header" variants={itemVariants}>
                <div className="dashboard-header-info">
                    <h1>Executive Overview</h1>
                    <p>Real-time analytics & hotel operations control panel</p>
                </div>
                <button className="refresh-btn" onClick={fetchData} disabled={loading}>
                    <RefreshCw size={18} className={loading ? 'spin' : ''} />
                    {loading ? 'Syncing...' : 'Live Sync'}
                </button>
            </motion.div>

            {error && (
                <motion.div className="error-alert" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                    {error}
                </motion.div>
            )}

            {/* Stats Cards Grid */}
            <div className="stats-container">
                <motion.div className="premium-card" variants={itemVariants}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <div>
                            <p className="card-label">Room Inventory</p>
                            <h2 className="card-value">{stats.rooms.total}</h2>
                        </div>
                        <div className="card-icon-wrapper" style={{ background: '#e0e7ff', color: '#4338ca' }}>
                            <Bed size={24} />
                        </div>
                    </div>
                    <div className="room-dots-grid">
                        <span className="status-dot-label available">{stats.rooms.available} Free</span>
                        <span className="status-dot-label booked">{stats.rooms.booked} Booked</span>
                        <span className="status-dot-label occupied">{stats.rooms.occupied} In</span>
                    </div>
                </motion.div>

                <motion.div className="premium-card" variants={itemVariants}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <div>
                            <p className="card-label">Active Bookings</p>
                            <h2 className="card-value">{stats.bookings.total}</h2>
                        </div>
                        <div className="card-icon-wrapper" style={{ background: '#d1fae5', color: '#065f46' }}>
                            <Calendar size={24} />
                        </div>
                    </div>
                    <p className="card-subtext success">
                        <TrendingUp size={14} /> {stats.bookings.confirmed} confirmed reservations
                    </p>
                </motion.div>

                <motion.div className="premium-card" variants={itemVariants}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <div>
                            <p className="card-label">Gross Revenue</p>
                            <h2 className="card-value">PKR {stats.revenue.toLocaleString()}</h2>
                        </div>
                        <div className="card-icon-wrapper" style={{ background: '#fef3c7', color: '#92400e' }}>
                            <DollarSign size={24} />
                        </div>
                    </div>
                    <p className="card-subtext info">
                        Total paid amount from all bookings
                    </p>
                </motion.div>

                <motion.div className="premium-card" variants={itemVariants}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <div>
                            <p className="card-label">Quality Index</p>
                            <h2 className="card-value">{stats.rating}</h2>
                        </div>
                        <div className="card-icon-wrapper" style={{ background: '#fef3c7', color: '#d97706' }}>
                            <Star size={24} fill="currentColor" />
                        </div>
                    </div>
                    <p className="card-subtext info">
                        Average room satisfaction score
                    </p>
                </motion.div>

                <motion.div className="premium-card" variants={itemVariants}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <div>
                            <p className="card-label">Maintenance</p>
                            <h2 className="card-value" style={{ color: stats.rooms.maintenance > 0 ? '#ef4444' : 'inherit' }}>
                                {stats.rooms.maintenance}
                            </h2>
                        </div>
                        <div className="card-icon-wrapper" style={{ background: '#fee2e2', color: '#991b1b' }}>
                            <Wrench size={24} />
                        </div>
                    </div>
                    <p className={`card-subtext ${stats.rooms.maintenance > 0 ? 'danger' : 'success'}`}>
                        {stats.rooms.maintenance > 0 ? 'Critical repairs pending' : 'All systems operational'}
                    </p>
                </motion.div>
            </div>

            {/* Split Grid for Tables */}
            <div className="dashboard-split-grid">
                {/* Recent Bookings Table */}
                <motion.div className="modern-table-card" variants={itemVariants}>
                    <div className="card-title-row">
                        <h3>Recent Arrivals</h3>
                        <button className="text-btn" onClick={() => navigate('/admin/bookings')}>View All <ChevronRight size={16} /></button>
                    </div>
                    <div style={{ overflowX: 'auto' }}>
                        <table className="modern-table">
                            <thead>
                                <tr>
                                    <th>Guest & Room</th>
                                    <th>Booked On</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentBookings.map(booking => (
                                    <tr key={booking._id}>
                                        <td>
                                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                <span style={{ fontWeight: '600', color: '#1e293b' }}>{booking.guestName}</span>
                                                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Room: {booking.room?.name || '---'}</span>
                                            </div>
                                        </td>
                                        <td style={{ color: '#64748b' }}>{formatToPKT(booking.createdAt)}</td>
                                        <td>
                                            <span className="premium-badge" style={getStatusStyle(booking.status)}>
                                                {booking.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </motion.div>

                {/* Maintenance Alerts Table */}
                <motion.div className="modern-table-card" variants={itemVariants}>
                    <div className="card-title-row">
                        <h3 className="urgent-alert-title">Maintenance Alerts</h3>
                    </div>
                    <div style={{ overflowX: 'auto' }}>
                        <table className="modern-table">
                            <thead>
                                <tr>
                                    <th>Room</th>
                                    <th>Issue Details</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {maintenanceRooms.length > 0 ? (
                                    maintenanceRooms.map(room => (
                                        <tr key={room._id}>
                                            <td><span className="premium-badge" style={{ background: '#f1f5f9', color: '#1e293b' }}>{room.name}</span></td>
                                            <td><span style={{ fontSize: '0.85rem', color: '#475569' }}>{room.maintenanceIssue}</span></td>
                                            <td>
                                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                    <button
                                                        className={`refresh-btn small ${calledTechnicians[room._id] ? 'active' : ''}`}
                                                        style={{ padding: '0.4rem 0.6rem', fontSize: '0.7rem' }}
                                                        onClick={() => handleCallTechnician(room._id, room.name)}
                                                    >
                                                        {calledTechnicians[room._id] ? 'Called' : 'Call'}
                                                    </button>
                                                    <button
                                                        className="refresh-btn small"
                                                        style={{ padding: '0.4rem 0.6rem', fontSize: '0.7rem', background: '#d1fae5', color: '#065f46', borderColor: '#d1fae5' }}
                                                        onClick={() => handleResolveMaintenance(room._id)}
                                                    >
                                                        Fixed
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="3" style={{ textAlign: 'center', padding: '2rem', color: '#10b981', fontWeight: '500' }}>
                                            ✅ All rooms are in perfect condition
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </motion.div>
            </div>

            {/* System Audit Log */}
            <motion.div className="modern-table-card" variants={itemVariants}>
                <div className="card-title-row">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <Activity size={20} color="#6366f1" />
                        <h3>Recent System Activity</h3>
                    </div>
                    <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Live audit trail</span>
                </div>
                <div style={{ overflowX: 'auto' }}>
                    <table className="modern-table">
                        <thead>
                            <tr>
                                <th>Timestamp</th>
                                <th>Actor</th>
                                <th>Action</th>
                                <th>Target</th>
                                <th>Details</th>
                            </tr>
                        </thead>
                        <tbody>
                            {auditLogs.slice(0, 10).map(log => (
                                <tr key={log._id}>
                                    <td style={{ color: '#64748b', fontSize: '0.8rem' }}>{formatToPKT(log.createdAt, true)}</td>
                                    <td>
                                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                                            <span style={{ fontWeight: '600' }}>{log.userId?.name || 'System'}</span>
                                            <span style={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{log.userId?.role}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <span className="audit-action-badge" style={{
                                            background: log.action.includes('CANCEL') || log.action.includes('MAINTENANCE') ? '#fee2e2' : '#dcfce7',
                                            color: log.action.includes('CANCEL') || log.action.includes('MAINTENANCE') ? '#dc2626' : '#166534'
                                        }}>
                                            {log.action.replace(/_/g, ' ')}
                                        </span>
                                    </td>
                                    <td style={{ fontSize: '0.85rem' }}>{log.targetType}</td>
                                    <td style={{ fontSize: '0.85rem', color: '#64748b' }}>
                                        {log.details?.roomName || log.details?.guestName || log.details?.issue || '---'}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </motion.div>
        </motion.div>
    );
};

export default AdminDashboard;
