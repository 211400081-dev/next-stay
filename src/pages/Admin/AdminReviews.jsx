import React, { useState, useEffect } from 'react';
import { Star, MessageSquare, RefreshCw, Filter, User, Home, Calendar, ThumbsUp, ThumbsDown, AlertCircle, Activity } from 'lucide-react';
import { reviewsAPI } from '../../services/api';
import { motion, AnimatePresence } from 'framer-motion';

const AdminReviews = () => {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filter, setFilter] = useState('All');

    const fetchReviews = async () => {
        try {
            setLoading(true);
            setError('');
            const data = await reviewsAPI.getAllReviews();
            setReviews(data || []);
        } catch (err) {
            console.error('Error fetching reviews:', err);
            setError('Failed to load guest reviews. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReviews();
    }, []);

    const filteredReviews = reviews.filter(rev => {
        if (filter === 'All') return true;
        if (filter === 'Positive') return rev.averageRating >= 4;
        if (filter === 'Negative') return rev.averageRating < 3;
        return true;
    });

    const averageScore = reviews.length > 0
        ? (reviews.reduce((acc, rev) => acc + rev.averageRating, 0) / reviews.length).toFixed(1)
        : '0.0';

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.05 } }
    };

    const itemVariants = {
        hidden: { y: 15, opacity: 0 },
        visible: { y: 0, opacity: 1 }
    };

    const RatingMini = ({ label, value }) => (
        <div style={{ marginBottom: '4px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', color: '#64748b', marginBottom: '2px', fontWeight: '600' }}>
                <span>{label}</span>
                <span>{value}/5</span>
            </div>
            <div style={{ height: '3px', background: '#f1f5f9', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{
                    height: '100%',
                    width: `${(value / 5) * 100}%`,
                    background: value >= 4 ? '#10b981' : value < 3 ? '#ef4444' : '#f59e0b',
                    borderRadius: '4px'
                }} />
            </div>
        </div>
    );

    return (
        <motion.div
            className="admin-page-container"
            initial="hidden"
            animate="visible"
            variants={containerVariants}
        >
            <motion.div className="dashboard-header" variants={itemVariants}>
                <div className="dashboard-header-info">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div className="card-icon-wrapper" style={{ background: '#eef2ff', color: '#6366f1', padding: '0.75rem' }}>
                            <MessageSquare size={24} />
                        </div>
                        <div>
                            <h1>Sentiment Analysis</h1>
                            <p>Real-time guest feedback and service quality monitoring</p>
                        </div>
                    </div>
                </div>
                <button className="refresh-btn" onClick={fetchReviews} disabled={loading}>
                    <RefreshCw size={18} className={loading ? 'spin' : ''} />
                    {loading ? 'Refreshing...' : 'Live Sync'}
                </button>
            </motion.div>

            {/* Quick Stats */}
            <div className="stats-container">
                <motion.div className="premium-card" variants={itemVariants}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <div>
                            <p className="card-label">Quality Score</p>
                            <h2 className="card-value">{averageScore}</h2>
                        </div>
                        <div className="card-icon-wrapper" style={{ background: '#fff8eb', color: '#f59e0b' }}>
                            <Star size={24} fill="currentColor" />
                        </div>
                    </div>
                    <p className="card-subtext info">
                        <Activity size={14} /> Global satisfaction average
                    </p>
                </motion.div>

                <motion.div className="premium-card" variants={itemVariants}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <div>
                            <p className="card-label">Appreciations</p>
                            <h2 className="card-value" style={{ color: '#10b981' }}>{reviews.filter(r => r.averageRating >= 4).length}</h2>
                        </div>
                        <div className="card-icon-wrapper" style={{ background: '#ecfdf5', color: '#059669' }}>
                            <ThumbsUp size={24} />
                        </div>
                    </div>
                    <p className="card-subtext success">
                        Positive feedback received
                    </p>
                </motion.div>

                <motion.div className="premium-card" variants={itemVariants}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <div>
                            <p className="card-label">Needs Attention</p>
                            <h2 className="card-value" style={{ color: '#ef4444' }}>{reviews.filter(r => r.averageRating < 3).length}</h2>
                        </div>
                        <div className="card-icon-wrapper" style={{ background: '#fef2f2', color: '#dc2626' }}>
                            <AlertCircle size={24} />
                        </div>
                    </div>
                    <p className="card-subtext danger">
                        Critical feedback count
                    </p>
                </motion.div>
            </div>

            <motion.div className="table-controls" variants={itemVariants}>
                <div className="tabs-container">
                    <button
                        className={`tab-btn ${filter === 'All' ? 'active' : ''}`}
                        onClick={() => setFilter('All')}
                    >
                        Total Feed ({reviews.length})
                    </button>
                    <button
                        className={`tab-btn ${filter === 'Positive' ? 'active' : ''}`}
                        onClick={() => setFilter('Positive')}
                        style={{ color: filter === 'Positive' ? '#059669' : '' }}
                    >
                        Positive
                    </button>
                    <button
                        className={`tab-btn ${filter === 'Negative' ? 'active' : ''}`}
                        onClick={() => setFilter('Negative')}
                        style={{ color: filter === 'Negative' ? '#dc2626' : '' }}
                    >
                        Critical
                    </button>
                </div>
            </motion.div>

            <motion.div className="modern-table-card" variants={itemVariants} style={{ padding: '0', overflow: 'hidden', border: '1px solid #e2e8f0' }}>
                {loading && reviews.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '5rem', color: '#64748b' }}>
                        <RefreshCw size={40} className="spin" style={{ color: '#6366f1', marginBottom: '1rem' }} />
                        <p style={{ fontWeight: '600' }}>Aggregating feedbacks...</p>
                    </div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table className="modern-table">
                            <thead>
                                <tr>
                                    <th style={{ paddingLeft: '2rem' }}>Guest</th>
                                    <th>Service Metrics</th>
                                    <th>Rating</th>
                                    <th>Feedback / Comment</th>
                                    <th>Unit</th>
                                    <th style={{ textAlign: 'right', paddingRight: '2rem' }}>Timestamp</th>
                                </tr>
                            </thead>
                            <AnimatePresence mode="popLayout">
                                <tbody>
                                    {filteredReviews.length === 0 ? (
                                        <tr>
                                            <td colSpan="6" style={{ textAlign: 'center', padding: '6rem', color: '#64748b' }}>
                                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                                                    <MessageSquare size={64} opacity={0.1} />
                                                    <p style={{ fontSize: '1.1rem', fontWeight: '500' }}>No records in this segment.</p>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredReviews.map((rev, index) => (
                                            <motion.tr
                                                key={rev._id}
                                                layout
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                exit={{ opacity: 0, scale: 0.98 }}
                                                transition={{ delay: index * 0.03 }}
                                            >
                                                <td style={{ paddingLeft: '2rem' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                                        <div className="admin-avatar" style={{ width: '38px', height: '38px', fontSize: '1rem', background: '#f1f5f9', color: '#475569', border: '2px solid white', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                                                            {rev.userName?.charAt(0) || 'G'}
                                                        </div>
                                                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                            <span style={{ fontWeight: '700', color: '#1e293b' }}>{rev.userName}</span>
                                                            <span style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Verified Guest</span>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td style={{ minWidth: '180px' }}>
                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                                        <RatingMini label="Cleanliness" value={rev.ratings.cleanliness} />
                                                        <RatingMini label="Comfort" value={rev.ratings.comfort} />
                                                        <RatingMini label="Staff" value={rev.ratings.staff} />
                                                    </div>
                                                </td>
                                                <td>
                                                    <span className={`premium-badge ${rev.averageRating >= 4 ? 'success' : rev.averageRating < 3 ? 'danger' : 'warning'}`} style={{ gap: '4px', fontSize: '0.85rem', padding: '0.4rem 0.75rem' }}>
                                                        <Star size={14} fill="currentColor" /> {rev.averageRating.toFixed(1)}
                                                    </span>
                                                </td>
                                                <td style={{ maxWidth: '350px' }}>
                                                    <div style={{ position: 'relative', padding: '0.5rem 0' }}>
                                                        <p style={{ fontSize: '0.9rem', color: '#334155', lineHeight: '1.6', fontWeight: '500' }}>
                                                            "{rev.comment}"
                                                        </p>
                                                        {rev.aiAnalysis && (
                                                            <p style={{ fontSize: '0.75rem', color: '#6366f1', marginTop: '0.5rem', fontStyle: 'italic', background: '#f5f7ff', padding: '4px 8px', borderRadius: '4px', borderLeft: '3px solid #6366f1' }}>
                                                                <span style={{ fontWeight: '700' }}>AI Summary:</span> {rev.aiAnalysis}
                                                            </p>
                                                        )}
                                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '6px' }}>
                                                            {rev.aiTags && rev.aiTags.map((tag, i) => (
                                                                <span key={i} style={{ fontSize: '0.65rem', background: '#f1f5f9', color: '#475569', padding: '2px 6px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                                                                    #{tag}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>
                                                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#475569', fontWeight: '600', fontSize: '0.85rem' }}>
                                                        <Home size={14} color="#6366f1" /> {rev.room?.name || 'N/A'}
                                                    </span>
                                                </td>
                                                <td style={{ textAlign: 'right', paddingRight: '2rem' }}>
                                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', fontSize: '0.8rem', color: '#64748b' }}>
                                                        <span style={{ fontWeight: '600', color: '#475569' }}>{new Date(rev.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                                                        <span>{new Date(rev.createdAt).getFullYear()}</span>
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

export default AdminReviews;
