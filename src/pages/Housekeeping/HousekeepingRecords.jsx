import React, { useState, useEffect } from 'react';
import { housekeepingAPI } from '../../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { History, CheckCircle, Play, AlertTriangle, RefreshCw, Calendar, X, Info, MapPin, Clock, User } from 'lucide-react';
import '../../pages/Housekeeping/Housekeeping.css';

const HousekeepingRecords = () => {
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedRecord, setSelectedRecord] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const fetchRecords = async () => {
        try {
            setLoading(true);
            const data = await housekeepingAPI.getMyRecords();
            setRecords(data);
        } catch (err) {
            console.error('Error fetching housekeeping records:', err);
            setError('Failed to load records');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRecords();
    }, []);

    const getActionIcon = (action, size = 18) => {
        switch (action) {
            case 'START_CLEANING':
                return <Play size={size} className="text-blue" />;
            case 'COMPLETE_CLEANING':
                return <CheckCircle size={size} className="text-green" />;
            case 'REPORT_MAINTENANCE':
                return <AlertTriangle size={size} className="text-red" />;
            default:
                return <History size={size} />;
        }
    };

    const getActionLabel = (action) => {
        switch (action) {
            case 'START_CLEANING': return 'Started Cleaning';
            case 'COMPLETE_CLEANING': return 'Completed Cleaning';
            case 'REPORT_MAINTENANCE': return 'Reported Issue';
            default: return action;
        }
    };

    const getActionColor = (action) => {
        switch (action) {
            case 'START_CLEANING': return '#2563eb';
            case 'COMPLETE_CLEANING': return '#16a34a';
            case 'REPORT_MAINTENANCE': return '#ef4444';
            default: return '#64748b';
        }
    };

    const formatDate = (dateString, full = false) => {
        const date = new Date(dateString);
        if (full) {
            return date.toLocaleString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hour12: true
            });
        }
        return date.toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
    };

    const openDetails = (record) => {
        setSelectedRecord(record);
        setIsModalOpen(true);
    };

    const closeDetails = () => {
        setIsModalOpen(false);
        setSelectedRecord(null);
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.05 } }
    };

    const itemVariants = {
        hidden: { opacity: 0, x: -15 },
        visible: { opacity: 1, x: 0 }
    };

    return (
        <div className="hk-modern-container">
            {/* Records Header */}
            <motion.div
                className="hk-shift-overview"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <div className="overview-main">
                    <div>
                        <h1>Operation Logs</h1>
                        <p>Historical Service Manifest</p>
                    </div>
                    <button className="hk-refresh-btn" onClick={fetchRecords} disabled={loading}>
                        <RefreshCw size={18} className={loading ? 'spin' : ''} />
                    </button>
                </div>

                <div className="overview-stats">
                    <div className="stat-card-v2">
                        <History size={18} />
                        <div><h3>{records.length}</h3><p>Total Records</p></div>
                    </div>
                </div>
            </motion.div>

            {loading ? (
                <div className="hk-loading-full">
                    <RefreshCw size={40} className="spin" />
                    <p>Accessing operation history...</p>
                </div>
            ) : records.length === 0 ? (
                <motion.div
                    className="hk-empty-state-v2"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                >
                    <div className="empty-icon-v2">📁</div>
                    <h2>No History</h2>
                    <p>No recorded activities found for this session profile.</p>
                </motion.div>
            ) : (
                <motion.div
                    className="hk-task-grid-v2"
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                >
                    <AnimatePresence mode="popLayout">
                        {records.map((record) => (
                            <motion.div
                                key={record._id}
                                className={`hk-card-v2 record-row ${record.action.toLowerCase().replace('_', '-')}`}
                                variants={itemVariants}
                                layout
                                whileHover={{ x: 10 }}
                                onClick={() => openDetails(record)}
                            >
                                <div className="room-number">#{record.details?.roomName || 'LOG'}</div>

                                <div className={`status-pill-v2 ${record.action.toLowerCase().replace('_', '-')}`}>
                                    {getActionLabel(record.action)}
                                </div>

                                <div className="card-middle">
                                    <h3>{formatDate(record.createdAt, true)}</h3>
                                    <div className="task-detail-row">
                                        <p>{record.details?.issue || 'Operational check completed'}</p>
                                    </div>
                                </div>

                                <div className="priority-tag">
                                    STAFF-{record.userId?.name ? record.userId.name.slice(0, 3).toUpperCase() : 'SYS'}
                                </div>

                                <button className="btn-go-v2">
                                    Detail <Info size={14} />
                                </button>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </motion.div>
            )}

            {/* Details Modal */}
            {isModalOpen && selectedRecord && (
                <div className="modal-overlay" style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000,
                    animation: 'fadeIn 0.2s ease-out'
                }}>
                    <div className="modal-content" style={{
                        background: 'white',
                        padding: '2rem',
                        borderRadius: '1.5rem',
                        width: '90%',
                        maxWidth: '500px',
                        position: 'relative',
                        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
                    }}>
                        <button
                            onClick={closeDetails}
                            style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', background: '#f1f5f9', border: 'none', cursor: 'pointer', color: '#64748b', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                        >
                            <X size={20} />
                        </button>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                            <div style={{
                                width: '50px',
                                height: '50px',
                                borderRadius: '1rem',
                                background: `${getActionColor(selectedRecord.action)}15`,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                {getActionIcon(selectedRecord.action, 24)}
                            </div>
                            <div>
                                <h3 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 800 }}>Task Details</h3>
                                <div style={{
                                    display: 'inline-block',
                                    padding: '0.25rem 0.75rem',
                                    borderRadius: '1rem',
                                    background: getActionColor(selectedRecord.action),
                                    color: 'white',
                                    fontSize: '0.75rem',
                                    fontWeight: 700,
                                    marginTop: '0.25rem',
                                    textTransform: 'uppercase'
                                }}>
                                    {getActionLabel(selectedRecord.action)}
                                </div>
                            </div>
                        </div>

                        <div className="details-grid" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: '#f8fafc', borderRadius: '1rem' }}>
                                <MapPin size={20} color="#64748b" />
                                <div>
                                    <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block', fontWeight: 600, textTransform: 'uppercase' }}>Location</span>
                                    <span style={{ fontSize: '1.1rem', fontWeight: 700, color: '#1e293b' }}>{selectedRecord.details?.roomName || 'N/A'}</span>
                                </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: '#f8fafc', borderRadius: '1rem' }}>
                                <Clock size={20} color="#64748b" />
                                <div>
                                    <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block', fontWeight: 600, textTransform: 'uppercase' }}>Timestamp</span>
                                    <span style={{ fontSize: '1.1rem', fontWeight: 700, color: '#1e293b' }}>{formatDate(selectedRecord.createdAt, true)}</span>
                                </div>
                            </div>

                            {selectedRecord.action === 'REPORT_MAINTENANCE' && selectedRecord.details?.issue && (
                                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', padding: '1rem', background: '#fef2f2', borderRadius: '1rem', border: '1px solid #fee2e2' }}>
                                    <AlertTriangle size={20} color="#ef4444" style={{ marginTop: '0.25rem' }} />
                                    <div>
                                        <span style={{ fontSize: '0.75rem', color: '#dc2626', display: 'block', fontWeight: 600, textTransform: 'uppercase' }}>Issue Details</span>
                                        <span style={{ fontSize: '1rem', fontWeight: 600, color: '#991b1b', lineHeight: 1.5 }}>{selectedRecord.details.issue}</span>
                                    </div>
                                </div>
                            )}

                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: '#f8fafc', borderRadius: '1rem' }}>
                                <User size={20} color="#64748b" />
                                <div>
                                    <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block', fontWeight: 600, textTransform: 'uppercase' }}>Staff Member</span>
                                    <span style={{ fontSize: '1.1rem', fontWeight: 700, color: '#1e293b' }}>{selectedRecord.userId?.name || 'You'}</span>
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={closeDetails}
                            style={{
                                width: '100%',
                                padding: '1rem',
                                background: '#1e293b',
                                color: 'white',
                                border: 'none',
                                borderRadius: '1rem',
                                fontWeight: 700,
                                fontSize: '1rem',
                                marginTop: '2rem',
                                cursor: 'pointer',
                                transition: 'background 0.2s'
                            }}
                        >
                            Close Details
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default HousekeepingRecords;
