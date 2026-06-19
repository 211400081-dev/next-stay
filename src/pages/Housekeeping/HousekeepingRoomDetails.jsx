import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle, Play, Droplets, Wrench, Camera, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { roomsAPI, housekeepingAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import './Housekeeping.css';

const HousekeepingRoomDetails = () => {
    const { id } = useParams(); // roomId
    const navigate = useNavigate();
    const { user } = useAuth();

    const [room, setRoom] = useState(null);
    const [issueReport, setIssueReport] = useState({ description: '', type: 'Plumbing' });
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);

    const fetchRoom = async () => {
        try {
            const roomData = await roomsAPI.getRoomById(id);
            setRoom(roomData);
        } catch (err) {
            console.error('Error fetching room:', err);
            alert('Failed to load room details');
            navigate('/housekeeping');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRoom();
    }, [id, navigate]);

    const handleStartCleaning = async () => {
        try {
            setActionLoading(true);
            await housekeepingAPI.startCleaning(id);
            alert('Cleaning started!');
            await fetchRoom(); // Refresh room data
        } catch (err) {
            console.error('Error starting cleaning:', err);
            alert('Failed to start cleaning');
        } finally {
            setActionLoading(false);
        }
    };

    const handleRoomReady = async () => {
        if (window.confirm('Mark room as Ready & Available?')) {
            try {
                setActionLoading(true);
                await housekeepingAPI.completeCleaning(id, user?._id);
                alert(`Room ${room?.name} is now Clean & Available!`);
                navigate('/housekeeping');
            } catch (err) {
                console.error('Error completing cleaning:', err);
                alert('Failed to mark room as ready');
            } finally {
                setActionLoading(false);
            }
        }
    };

    const handleReportIssue = async (e) => {
        e.preventDefault();

        if (!issueReport.description) {
            alert('Please describe the issue');
            return;
        }

        if (window.confirm(`Report ${issueReport.type} issue? Room will be marked for maintenance.`)) {
            try {
                setActionLoading(true);
                await housekeepingAPI.reportIssue(
                    id,
                    issueReport.type,
                    issueReport.description,
                    user?._id
                );
                alert(`Issue Reported: ${issueReport.type} - ${issueReport.description}\nMaintenance team will be notified.`);
                setIssueReport({ description: '', type: 'Plumbing' });
                navigate('/housekeeping');
            } catch (err) {
                console.error('Error reporting issue:', err);
                alert('Failed to report issue');
            } finally {
                setActionLoading(false);
            }
        }
    };

    const handlePhotoUpload = () => {
        document.getElementById('photo-upload').click();
    };

    if (loading) {
        return (
            <div style={{ textAlign: 'center', padding: '3rem' }}>
                <p>Loading room details...</p>
            </div>
        );
    }

    if (!room) {
        return (
            <div style={{ textAlign: 'center', padding: '3rem' }}>
                <p>Room not found</p>
                <button onClick={() => navigate('/housekeeping')}>Back to Tasks</button>
            </div>
        );
    }

    return (
        <motion.div
            className="hk-modern-container"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
        >
            {/* Room Detail Header */}
            <div className="hk-shift-overview" style={{ marginBottom: '2rem' }}>
                <div className="overview-main">
                    <div>
                        <button className="hk-back-link" onClick={() => navigate('/housekeeping')}>
                            <ArrowLeft size={16} /> Back to Console
                        </button>
                        <h1 style={{ marginTop: '1rem' }}>Room {room.name}</h1>
                        <p>Unit Detail • Level {room.floor}</p>
                    </div>
                    <div className={`status-pill-v2 ${room.status.toLowerCase().replace(' ', '-')}`} style={{ padding: '0.6rem 1.25rem', fontSize: '0.9rem' }}>
                        {room.status}
                    </div>
                </div>
            </div>

            <div className="hk-task-grid-v2" style={{ gridTemplateColumns: 'minmax(300px, 1fr) 400px', display: 'grid', gap: '2rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    {/* Integrated Report & Criteria Interface */}
                    <div className="hk-card-v2 no-hover">
                        <div className="card-middle">
                            <div className="hk-unit-data-section" style={{ marginBottom: '3rem', paddingBottom: '2.5rem', borderBottom: '1px solid var(--console-border)' }}>
                                <h4 style={{ fontSize: '0.85rem', color: 'var(--console-text-muted)', textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <AlertCircle size={16} /> Technical Unit Data
                                </h4>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '2rem' }}>
                                    <div className="hk-detail-item" style={{ border: 'none', padding: 0 }}>
                                        <span className="detail-label">Location</span>
                                        <span className="detail-val">Floor {room.floor}</span>
                                    </div>
                                    <div className="hk-detail-item" style={{ border: 'none', padding: 0 }}>
                                        <span className="detail-label">Classification</span>
                                        <span className="detail-val">{room.type}</span>
                                    </div>
                                    <div className="hk-detail-item" style={{ border: 'none', padding: 0 }}>
                                        <span className="detail-label">Configuration</span>
                                        <span className="detail-val">{room.capacity} Person</span>
                                    </div>
                                    <div className="hk-detail-item" style={{ border: 'none', padding: 0 }}>
                                        <span className="detail-label">Daily Tariff</span>
                                        <span className="detail-val">PKR {room.price?.toLocaleString()}</span>
                                    </div>
                                </div>

                                <div style={{ marginTop: '2rem' }}>
                                    <span className="detail-label" style={{ display: 'block', marginBottom: '0.75rem' }}>Operational Amenities</span>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                        {room.amenities && room.amenities.length > 0 ? (
                                            room.amenities.map((amenity, idx) => (
                                                <span key={idx} style={{ background: 'var(--console-glass)', padding: '0.4rem 0.8rem', borderRadius: '6px', fontSize: '0.75rem', border: '1px solid var(--console-border)', color: 'white' }}>
                                                    {amenity}
                                                </span>
                                            ))
                                        ) : (
                                            <span style={{ fontSize: '0.8rem', opacity: 0.6 }}>No specific amenities listed</span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <form onSubmit={handleReportIssue} className="hk-console-form">
                                <h3 style={{ fontSize: '1.1rem', color: 'white', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <AlertCircle size={20} className="text-maintenance" />
                                    Active Fault Reporting
                                </h3>
                                <div className="form-group-v2">
                                    <label style={{ fontSize: '0.7rem', color: 'var(--console-text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Fault Classification</label>
                                    <select
                                        value={issueReport.type}
                                        onChange={(e) => setIssueReport({ ...issueReport, type: e.target.value })}
                                        className="hk-select-v2"
                                    >
                                        <option value="Plumbing">Plumbing</option>
                                        <option value="Electrical">Electrical</option>
                                        <option value="Appliance">Appliance / IT</option>
                                        <option value="Furniture">Furniture</option>
                                        <option value="Other">Miscellaneous</option>
                                    </select>
                                </div>
                                <div className="form-group-v2">
                                    <label style={{ fontSize: '0.7rem', color: 'var(--console-text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Technical Description</label>
                                    <textarea
                                        placeholder="Detailed explanation of the issue..."
                                        value={issueReport.description}
                                        onChange={(e) => setIssueReport({ ...issueReport, description: e.target.value })}
                                        className="hk-textarea-v2"
                                        rows="4"
                                        required
                                    ></textarea>
                                </div>
                                <div className="form-actions-v2">
                                    <button type="button" className="hk-utility-btn" onClick={handlePhotoUpload}>
                                        <Camera size={18} />
                                        <span>Asset Scan</span>
                                    </button>
                                    <button type="submit" className="hk-submit-btn" disabled={actionLoading}>
                                        <AlertCircle size={18} />
                                        <span>{actionLoading ? 'Transmitting...' : 'Report Fault'}</span>
                                    </button>
                                </div>
                            </form>
                        </div>

                        {room.maintenanceIssue && (
                            <div className={`maintenance-msg large ${room.maintenanceIssue.startsWith('[FIXED]') ? 'resolved' : 'urgent'}`} style={{ marginTop: '1.5rem' }}>
                                {room.maintenanceIssue.startsWith('[FIXED]') ? <CheckCircle size={20} /> : <Wrench size={20} />}
                                <div>
                                    <strong>{room.maintenanceIssue.startsWith('[FIXED]') ? 'Issue Resolved' : 'Active Technical Fault'}</strong>
                                    <p>{room.maintenanceIssue.replace('[FIXED]', '').trim()}</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Operations Panel */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div className="hk-card-v2 status-control-card no-hover">
                        <div className="card-middle">
                            <h3 style={{ fontSize: '1.1rem', color: 'white', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <Play size={18} />
                                Operational Control
                            </h3>

                            {room.status === 'Dirty' && (
                                <button className="hk-command-btn start" onClick={handleStartCleaning} disabled={actionLoading}>
                                    <Play size={22} fill="currentColor" />
                                    <div style={{ textAlign: 'left' }}>
                                        <span style={{ display: 'block' }}>{actionLoading ? 'Initializing...' : 'Begin Cleaning'}</span>
                                        <span style={{ fontSize: '0.7rem', opacity: 0.8, fontWeight: 500 }}>Start service session</span>
                                    </div>
                                </button>
                            )}

                            {room.status === 'In Progress' && (
                                <div className="ops-active-status" style={{ background: 'rgba(234, 179, 8, 0.1)', padding: '1.5rem', borderRadius: '10px', border: '1px solid rgba(234, 179, 8, 0.2)', marginBottom: '1rem', width: '100%' }}>
                                    <Droplets size={28} className="pulse-icon" />
                                    <div style={{ textAlign: 'center' }}>
                                        <span style={{ display: 'block', fontSize: '1rem' }}>Cleaning Active</span>
                                        <span style={{ fontSize: '0.7rem', opacity: 0.8 }}>Session in progress</span>
                                    </div>
                                </div>
                            )}

                            {(room.status === 'In Progress' || room.status === 'Dirty') && (
                                <button className="hk-command-btn finish" onClick={handleRoomReady} disabled={actionLoading}>
                                    <CheckCircle size={22} />
                                    <div style={{ textAlign: 'left' }}>
                                        <span style={{ display: 'block' }}>{actionLoading ? 'Finalizing...' : 'Mark as Ready'}</span>
                                        <span style={{ fontSize: '0.7rem', opacity: 0.8, fontWeight: 500 }}>Release to available inventory</span>
                                    </div>
                                </button>
                            )}

                            {room.status === 'Available' && (
                                <div className="ops-success-status" style={{ background: 'rgba(34, 197, 94, 0.1)', padding: '2rem', borderRadius: '10px', border: '1px solid rgba(34, 197, 94, 0.2)', width: '100%' }}>
                                    <CheckCircle size={40} />
                                    <h4 style={{ margin: '1rem 0 0.5rem', fontSize: '1.2rem' }}>All Systems Nominal</h4>
                                    <p style={{ fontSize: '0.9rem', opacity: 0.9 }}>Room is clean and ready for guests.</p>
                                </div>
                            )}
                        </div>
                    </div>

                    <button className="hk-cancel-btn" onClick={() => navigate('/housekeeping')} style={{ marginTop: 'auto' }}>
                        Cancel Session
                    </button>
                </div>
            </div>
            <input type="file" id="photo-upload" style={{ display: 'none' }} />
        </motion.div>
    );
};

export default HousekeepingRoomDetails;
