import React, { useState, useEffect } from 'react';
import { Bell, CheckSquare, Trash2, ArrowLeft, Filter, AlertCircle, Clock, CheckCircle, Info } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { notificationsAPI } from '../../services/api';
import './ReceptionNotifications.css';

const ReceptionNotifications = () => {
    const navigate = useNavigate();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeFilter, setActiveFilter] = useState('all');

    const fetchNotifications = async () => {
        try {
            setLoading(true);
            const data = await notificationsAPI.getNotifications({ role: 'reception' });
            setNotifications(data);
        } catch (err) {
            console.error('Error fetching notifications:', err);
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
            setNotifications(prev => prev.filter(n => n._id !== id));
        } catch (err) {
            console.error('Error marking as read:', err);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to remove this notification permanently?')) {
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
            case 'warning': return <AlertCircle size={24} color="#f59e0b" />;
            case 'success': return <CheckCircle size={24} color="#10b981" />;
            case 'info': return <Clock size={24} color="#3b82f6" />;
            case 'danger': return <AlertCircle size={24} color="#f43f5e" />;
            default: return <Bell size={24} color="#6366f1" />;
        }
    };

    const filteredNotifications = notifications.filter(n => {
        if (activeFilter === 'all') return true;
        return n.module === activeFilter;
    });

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
    };

    const itemVariants = {
        hidden: { x: -20, opacity: 0 },
        visible: { x: 0, opacity: 1 },
        exit: { x: 20, opacity: 0 }
    };

    return (
        <div className="notifications-page">
            <div className="notifications-container">
                <motion.header
                    className="page-header"
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <div className="header-title">
                        <h1>Notifications Center</h1>
                        <p>Manage all receptionist alerts and system messages</p>
                    </div>
                </motion.header>

                <motion.div
                    className="notifications-card"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <div className="card-filters">
                        <div className="filter-group">
                            {['all', 'booking', 'maintenance', 'system'].map((filter) => (
                                <button
                                    key={filter}
                                    className={`filter-btn ${activeFilter === filter ? 'active' : ''}`}
                                    onClick={() => setActiveFilter(filter)}
                                >
                                    {filter.charAt(0) + filter.slice(1)}
                                </button>
                            ))}
                        </div>
                        <motion.span
                            key={filteredNotifications.length}
                            initial={{ scale: 0.8 }}
                            animate={{ scale: 1 }}
                            className="count-badge"
                        >
                            {filteredNotifications.length} Alerts
                        </motion.span>
                    </div>

                    <div className="notifications-list">
                        <AnimatePresence mode="popLayout">
                            {loading ? (
                                <motion.div
                                    className="loading-state"
                                    key="loading"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                >
                                    <div className="spinner"></div>
                                    <p>Checking for updates...</p>
                                </motion.div>
                            ) : filteredNotifications.length === 0 ? (
                                <motion.div
                                    className="empty-state"
                                    key="empty"
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                >
                                    <div className="icon-circle">
                                        <Bell size={48} />
                                    </div>
                                    <h2>All Caught Up!</h2>
                                    <p>Your notification database is clear.</p>
                                </motion.div>
                            ) : (
                                filteredNotifications.map(notif => (
                                    <motion.div
                                        key={notif._id}
                                        className={`notif-item ${notif.type} ${notif.isRead ? 'read' : 'unread'}`}
                                        variants={itemVariants}
                                        initial="hidden"
                                        animate="visible"
                                        exit="exit"
                                        layout
                                    >
                                        <div className="notif-icon">
                                            {getIcon(notif.type)}
                                            {!notif.isRead && <span className="unread-dot"></span>}
                                        </div>
                                        <div className="notif-content">
                                            <div className="notif-header">
                                                <h3>{notif.title}</h3>
                                                <span className="time">{new Date(notif.createdAt).toLocaleString()}</span>
                                            </div>
                                            <p>{notif.message}</p>
                                        </div>
                                        <div className="notif-actions">
                                            {!notif.isRead && (
                                                <motion.button
                                                    whileHover={{ scale: 1.05 }}
                                                    whileTap={{ scale: 0.95 }}
                                                    onClick={() => handleMarkAsRead(notif._id)}
                                                    className="action-btn-circle read"
                                                    title="Mark as Read"
                                                >
                                                    <CheckSquare size={18} />
                                                </motion.button>
                                            )}
                                            <motion.button
                                                whileHover={{ scale: 1.05 }}
                                                whileTap={{ scale: 0.95 }}
                                                onClick={() => handleDelete(notif._id)}
                                                className="action-btn-circle delete"
                                                title="Remove"
                                            >
                                                <Trash2 size={18} />
                                            </motion.button>
                                        </div>
                                    </motion.div>
                                ))
                            )}
                        </AnimatePresence>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default ReceptionNotifications;
