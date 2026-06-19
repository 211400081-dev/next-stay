import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, AlertTriangle, Droplets, Wrench, RefreshCw, Clock, Layers, Filter, ArrowRight } from 'lucide-react';
import { housekeepingAPI } from '../../services/api';

const HousekeepingTasks = () => {
    const navigate = useNavigate();
    const [filter, setFilter] = useState('All');
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchTasks = async () => {
        try {
            setLoading(true);
            setError('');
            const tasksData = await housekeepingAPI.getTasks();
            setTasks(tasksData);
        } catch (err) {
            console.error('Error fetching tasks:', err);
            setError('Failed to load tasks');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTasks();
        const interval = setInterval(fetchTasks, 30000);
        return () => clearInterval(interval);
    }, []);

    const filteredTasks = tasks.filter(task => {
        if (filter === 'All') return true;
        return task.status === filter;
    });

    const stats = {
        total: tasks.length,
        dirty: tasks.filter(t => t.status === 'Dirty').length,
        progress: tasks.filter(t => t.status === 'In Progress').length,
        maintenance: tasks.filter(t => t.status === 'Maintenance').length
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
            {/* Shift Overview Header */}
            <motion.div
                className="hk-shift-overview"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <div className="overview-main">
                    <div>
                        <h1>Console v2.0</h1>
                        <p>Real-time Service Operations</p>
                    </div>
                    <button className="hk-refresh-btn" onClick={fetchTasks} disabled={loading}>
                        <RefreshCw size={18} className={loading ? 'spin' : ''} />
                    </button>
                </div>

                <div className="overview-stats">
                    <div className="stat-card-v2 total">
                        <Layers size={18} />
                        <div><h3>{stats.total}</h3><p>Active</p></div>
                    </div>
                    <div className="stat-card-v2 dirty">
                        <Droplets size={18} />
                        <div><h3>{stats.dirty}</h3><p>Critical</p></div>
                    </div>
                    <div className="stat-card-v2 progress">
                        <Clock size={18} />
                        <div><h3>{stats.progress}</h3><p>Active Cleaning</p></div>
                    </div>
                </div>
            </motion.div>

            {/* Premium Tabs */}
            <div className="hk-controls">
                <div className="hk-tabs-modern">
                    {['All', 'Dirty', 'In Progress', 'Maintenance'].map(type => (
                        <button
                            key={type}
                            className={`hk-tab-v2 ${filter === type ? 'active' : ''}`}
                            onClick={() => setFilter(type)}
                        >
                            {type}
                            {stats[type.toLowerCase().replace(' ', '')] > 0 && (
                                <span className="tab-count">{stats[type.toLowerCase().replace(' ', '')]}</span>
                            )}
                        </button>
                    ))}
                </div>
            </div>

            {loading && tasks.length === 0 ? (
                <div className="hk-loading-full">
                    <RefreshCw size={40} className="spin" />
                    <p>Syncing encrypted service stream...</p>
                </div>
            ) : (
                <motion.div
                    className="hk-task-grid-v2"
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                >
                    <AnimatePresence mode="popLayout">
                        {filteredTasks.length > 0 ? (
                            filteredTasks.map(task => (
                                <motion.div
                                    key={task._id}
                                    className={`hk-card-v2 ${task.status.toLowerCase().replace(' ', '-')}`}
                                    variants={itemVariants}
                                    layout
                                    whileHover={{ x: 10 }}
                                    onClick={() => navigate(`/housekeeping/room/${task._id}`)}
                                >
                                    <div className="room-number">{task.name}</div>

                                    <div className={`status-pill-v2 ${task.status.toLowerCase().replace(' ', '-')}`}>
                                        {task.status}
                                    </div>

                                    <div className="card-middle">
                                        <h3>Level {task.floor} • Sec {task.floor > 5 ? 'Bravo' : 'Alpha'}</h3>
                                        <div className="task-detail-row">
                                            {task.status === 'Maintenance' ? (
                                                <div className="maintenance-msg">
                                                    <Wrench size={14} />
                                                    {task.maintenanceIssue || 'Tech intervention required'}
                                                </div>
                                            ) : (
                                                <p>{task.guestName ? `Last: ${task.guestName}` : 'Cleaning Folio • Standard'}</p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="priority-tag">
                                        {task.priority === 'high' ? 'High Impact' : 'Monitoring'}
                                    </div>

                                    <button className="btn-go-v2">
                                        Initiate <ArrowRight size={14} />
                                    </button>
                                </motion.div>
                            ))
                        ) : (
                            <motion.div
                                className="hk-empty-state-v2"
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                            >
                                <div className="empty-icon-v2">⚡</div>
                                <h2>All Clear</h2>
                                <p>System status: Nominal. No {filter !== 'All' ? filter.toLowerCase() : ''} tasks detected.</p>
                                <button className="hk-secondary-btn" onClick={() => setFilter('All')}>Full Status Check</button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>
            )}
        </div>
    );
};

export default HousekeepingTasks;
