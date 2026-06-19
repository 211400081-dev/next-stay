import React, { useState, useEffect } from 'react';
import { Bell, CheckSquare, Trash2, Filter, AlertCircle, Clock, CheckCircle, ShieldAlert, Archive, Inbox, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { notificationsAPI } from '../../services/api';
import { motion, AnimatePresence } from 'framer-motion';

const AdminNotifications = () => {
    const navigate = useNavigate();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeFilter, setActiveFilter] = useState('all');

    const fetchNotifications = async () => {
        try {
            setLoading(true);
            const data = await notificationsAPI.getNotifications({ role: 'admin' });
            setNotifications(data);
        } catch (err) {
            console.error('Error fetching admin notifications:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    const handleMarkAsRead = async (id) => {
        try {
            await notificationsAPI.markAsRead(id);
            setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
        } catch (err) {
            console.error('Error marking as read:', err);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Remove this notification permanently?')) {
            try {
                await notificationsAPI.deleteNotification(id);
                setNotifications(prev => prev.filter(n => n._id !== id));
            } catch (err) {
                console.error('Error deleting notification:', err);
            }
        }
    };

    const getIcon = (type) => {
        switch (type) {
            case 'warning': return <AlertCircle size={22} color="#f59e0b" />;
            case 'success': return <CheckCircle size={22} color="#10b981" />;
            case 'danger': return <ShieldAlert size={22} color="#ef4444" />;
            default: return <Bell size={22} color="#6366f1" />;
        }
    };

    const filteredNotifications = notifications.filter(n => {
        if (activeFilter === 'all') return true;
        return n.module === activeFilter;
    });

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

    return (
        <motion.div
            className="admin-page-container"
            initial="hidden"
            animate="visible"
            variants={containerVariants}
        >
            <motion.div
                className="dashboard-header"
                variants={itemVariants}
                style={{ maxWidth: '1000px', margin: '0 auto 2.5rem' }}
            >
                <div className="dashboard-header-info">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div>
                            <h1>Notification Center</h1>
                            <p>Detailed view of all system-generated alerts and staff logs</p>
                        </div>
                    </div>
                </div>
                <div className="header-actions">
                    <button className="refresh-btn" onClick={fetchNotifications} disabled={loading}>
                        <RefreshCw size={18} className={loading ? 'spin' : ''} />
                    </button>
                </div>
            </motion.div>

            <motion.div
                className="notif-card-container"
                variants={itemVariants}
                style={{ maxWidth: '1000px', margin: '0 auto' }}
            >
                <div className="notif-filter-bar">
                    <div className="notif-tabs">
                        <button
                            className={`notif-tab ${activeFilter === 'all' ? 'active' : ''}`}
                            onClick={() => setActiveFilter('all')}
                        >
                            All Alerts
                        </button>
                        <button
                            className={`notif-tab ${activeFilter === 'booking' ? 'active' : ''}`}
                            onClick={() => setActiveFilter('booking')}
                        >
                            Bookings
                        </button>
                        <button
                            className={`notif-tab ${activeFilter === 'maintenance' ? 'active' : ''}`}
                            onClick={() => setActiveFilter('maintenance')}
                        >
                            Maintenance
                        </button>
                        <button
                            className={`notif-tab ${activeFilter === 'system' ? 'active' : ''}`}
                            onClick={() => setActiveFilter('system')}
                        >
                            System
                        </button>
                    </div>
                    <span className="count-badge" style={{ background: 'rgba(99, 102, 241, 0.1)', color: '#6366f1' }}>
                        {filteredNotifications.length} active logs
                    </span>
                </div>

                <div className="notif-list">
                    {loading ? (
                        <div className="loading-state" style={{ padding: '6rem 2rem', textAlign: 'center' }}>
                            <RefreshCw size={40} className="spin" color="#cbd5e1" style={{ marginBottom: '1rem' }} />
                            <p style={{ color: '#94a3b8', fontWeight: '600' }}>Syncing with server...</p>
                        </div>
                    ) : filteredNotifications.length === 0 ? (
                        <motion.div
                            className="empty-state"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            style={{ padding: '8rem 2rem', textAlign: 'center' }}
                        >
                            <div className="icon-circle" style={{ width: '80px', height: '80px', borderRadius: '50%', background: '#f1f5f9', margin: '0 auto 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#cbd5e1' }}>
                                <Inbox size={40} />
                            </div>
                            <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#1e293b', marginBottom: '0.5rem' }}>Clean Slate</h2>
                            <p style={{ color: '#64748b' }}>No system notifications found for this category.</p>
                        </motion.div>
                    ) : (
                        <AnimatePresence>
                            {filteredNotifications.map(notif => (
                                <motion.div
                                    key={notif._id}
                                    className={`notif-entry ${notif.type} ${notif.isRead ? 'read' : 'unread'}`}
                                    layout
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                >
                                    <div className="notif-icon-box">
                                        {getIcon(notif.type)}
                                        {!notif.isRead && <span className="unread-indicator"></span>}
                                    </div>
                                    <div className="notif-info">
                                        <div className="notif-top">
                                            <h3>{notif.title}</h3>
                                            <span className="notif-time">{new Date(notif.createdAt).toLocaleString()}</span>
                                        </div>
                                        <p className="notif-desc">{notif.message}</p>
                                        <div className="notif-footer">
                                            {!notif.isRead && (
                                                <button
                                                    onClick={() => handleMarkAsRead(notif._id)}
                                                    className="notif-action mark-read"
                                                >
                                                    <CheckSquare size={16} /> Mark as Resolved
                                                </button>
                                            )}
                                            <button
                                                onClick={() => handleDelete(notif._id)}
                                                className="notif-action archive"
                                            >
                                                <Archive size={16} /> Archive Log
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    )}
                </div>
            </motion.div>
        </motion.div>
    );
};

export default AdminNotifications;
