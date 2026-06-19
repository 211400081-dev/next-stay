import React, { useState, useEffect } from 'react';
import { UserPlus, Trash2, Shield, User, X, RefreshCw, Eye, EyeOff, Mail, Key, Briefcase, Calendar, Info } from 'lucide-react';
import { usersAPI } from '../../services/api';
import { motion, AnimatePresence } from 'framer-motion';

const AdminUsers = () => {
    const [activeTab, setActiveTab] = useState('staff'); // 'staff' or 'guests'
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isSidePanelOpen, setIsSidePanelOpen] = useState(false);
    const [isResetModalOpen, setIsResetModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [newPassword, setNewPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    // New Staff Form State
    const [newStaff, setNewStaff] = useState({
        name: '',
        email: '',
        password: '',
        role: 'reception'
    });

    // Fetch users from backend
    const fetchUsers = async () => {
        try {
            setLoading(true);
            setError('');
            const data = await usersAPI.getAllUsers();
            setUsers(data || []);
        } catch (err) {
            console.error('Error fetching users:', err);
            setError('Failed to load user directory. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    // Filter staff (admin, reception, housekeeping) vs guests
    const staffMembers = users.filter(u => u.role !== 'guest');
    const guests = users.filter(u => u.role === 'guest');

    const handleDelete = async (id) => {
        if (window.confirm('CRITICAL: Are you sure you want to remove this account? This action cannot be undone.')) {
            try {
                await usersAPI.deleteUser(id);
                await fetchUsers(); // Refresh list
            } catch (err) {
                console.error('Error deleting user:', err);
                alert('Failed to delete user account.');
            }
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        try {
            await usersAPI.updateUser(selectedUser._id, { password: newPassword });
            alert('Access credentials updated successfully!');
            setIsResetModalOpen(false);
            setNewPassword('');
            setSelectedUser(null);
        } catch (err) {
            console.error('Error resetting password:', err);
            alert(err.response?.data?.message || 'Failed to update credentials.');
        }
    };

    const handleAddStaff = async (e) => {
        e.preventDefault();
        try {
            await usersAPI.createUser(newStaff);
            setIsSidePanelOpen(false);
            setNewStaff({ name: '', email: '', password: '', role: 'reception' });
            await fetchUsers(); // Refresh list
        } catch (err) {
            console.error('Error creating user:', err);
            alert(err.response?.data?.message || 'Failed to create staff account.');
        }
    };

    const formatRole = (role) => {
        return role.charAt(0).toUpperCase() + role.slice(1);
    };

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
                        <Shield size={28} color="#6366f1" />
                        <h1>Users & Staff</h1>
                    </div>
                    <p>Manage system permissions and guest directory</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button className="refresh-btn" onClick={fetchUsers} disabled={loading}>
                        <RefreshCw size={18} className={loading ? 'spin' : ''} />
                        Sync Data
                    </button>
                    {activeTab === 'staff' && (
                        <button className="btn btn-primary add-btn" onClick={() => setIsSidePanelOpen(true)}>
                            <UserPlus size={20} /> Add Staff Member
                        </button>
                    )}
                </div>
            </motion.div>

            {error && (
                <motion.div className="error-alert" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                    <Info size={18} />
                    <span>{error}</span>
                    <button onClick={fetchUsers} className="text-btn">Retry Sync</button>
                </motion.div>
            )}

            <motion.div className="tabs-container" variants={itemVariants}>
                <button
                    className={`tab-btn ${activeTab === 'staff' ? 'active' : ''}`}
                    onClick={() => setActiveTab('staff')}
                >
                    <Shield size={18} /> Staff ({staffMembers.length})
                </button>
                <button
                    className={`tab-btn ${activeTab === 'guests' ? 'active' : ''}`}
                    onClick={() => setActiveTab('guests')}
                >
                    <User size={18} /> Guests ({guests.length})
                </button>
            </motion.div>

            <motion.div className="modern-table-card" variants={itemVariants} style={{ padding: '0' }}>
                {loading && users.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '5rem', color: '#64748b' }}>
                        <RefreshCw size={40} className="spin" style={{ color: '#6366f1', marginBottom: '1rem' }} />
                        <p style={{ fontWeight: '500' }}>Loading user directory...</p>
                    </div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table className="modern-table">
                            <thead>
                                <tr>
                                    <th>User Profile</th>
                                    <th>Access Email</th>
                                    <th>Designation</th>
                                    <th>Registry Date</th>
                                    <th style={{ textAlign: 'right' }}>Management</th>
                                </tr>
                            </thead>
                            <AnimatePresence mode="wait">
                                <motion.tbody
                                    key={activeTab}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 10 }}
                                    transition={{ duration: 0.2 }}
                                >
                                    {(activeTab === 'staff' ? staffMembers : guests).length === 0 ? (
                                        <tr>
                                            <td colSpan="5" style={{ textAlign: 'center', padding: '4rem', color: '#64748b' }}>
                                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                                                    <User size={48} opacity={0.2} />
                                                    <p>No {activeTab} accounts found in specific registry.</p>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        (activeTab === 'staff' ? staffMembers : guests).map((user, index) => (
                                            <motion.tr
                                                key={user._id}
                                                layout
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                transition={{ delay: index * 0.02 }}
                                            >
                                                <td>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#eef2ff', color: '#6366f1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '0.8rem' }}>
                                                            {user.name.charAt(0)}
                                                        </div>
                                                        <span className="font-medium">{user.name}</span>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#475569' }}>
                                                        <Mail size={14} /> {user.email}
                                                    </div>
                                                </td>
                                                <td>
                                                    <span className={`status-badge ${user.role}`}>
                                                        {formatRole(user.role)}
                                                    </span>
                                                </td>
                                                <td>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', fontSize: '0.85rem' }}>
                                                        <Calendar size={14} /> {formatDate(user.createdAt)}
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="action-buttons" style={{ justifyContent: 'flex-end' }}>
                                                        {user.role !== 'guest' && (
                                                            <button
                                                                className="action-btn edit"
                                                                onClick={() => {
                                                                    setSelectedUser(user);
                                                                    setIsResetModalOpen(true);
                                                                }}
                                                                title="Override Password"
                                                            >
                                                                <Key size={16} />
                                                            </button>
                                                        )}
                                                        <button
                                                            className="action-btn delete"
                                                            onClick={() => handleDelete(user._id)}
                                                            title="Purge Account"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </motion.tr>
                                        ))
                                    )}
                                </motion.tbody>
                            </AnimatePresence>
                        </table>
                    </div>
                )}
            </motion.div>

            {/* Side Panel for Create Staff */}
            <AnimatePresence>
                {isSidePanelOpen && (
                    <>
                        <motion.div
                            className="side-panel-overlay open"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsSidePanelOpen(false)}
                        />
                        <motion.div
                            className="side-panel open"
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            style={{
                                background: 'rgba(255, 255, 255, 0.95)',
                                backdropFilter: 'blur(10px)',
                                borderLeft: '1px solid rgba(255, 255, 255, 0.3)'
                            }}
                        >
                            <div className="panel-header">
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <UserPlus color="#6366f1" size={24} />
                                    <h2>New Staff Node</h2>
                                </div>
                                <button className="close-btn" onClick={() => setIsSidePanelOpen(false)}>
                                    <X size={24} />
                                </button>
                            </div>

                            <form onSubmit={handleAddStaff} className="panel-form">
                                <div className="form-group">
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <User size={14} /> Identity Name
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Full Name"
                                        required
                                        value={newStaff.name}
                                        onChange={(e) => setNewStaff({ ...newStaff, name: e.target.value })}
                                        style={{ background: '#f8fafc' }}
                                    />
                                </div>

                                <div className="form-group">
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <Mail size={14} /> System Email
                                    </label>
                                    <input
                                        type="email"
                                        placeholder="email@example.com"
                                        required
                                        value={newStaff.email}
                                        onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })}
                                        style={{ background: '#f8fafc' }}
                                    />
                                </div>

                                <div className="form-group" style={{ position: 'relative' }}>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <Key size={14} /> Secure Access Token
                                    </label>
                                    <div style={{ position: 'relative' }}>
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            placeholder="Min 6 characters"
                                            required
                                            minLength="6"
                                            value={newStaff.password}
                                            onChange={(e) => setNewStaff({ ...newStaff, password: e.target.value })}
                                            style={{ background: '#f8fafc', paddingRight: '2.5rem' }}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', border: 'none', background: 'none', cursor: 'pointer', color: '#64748b' }}
                                        >
                                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <Briefcase size={14} /> Service Role
                                    </label>
                                    <select
                                        value={newStaff.role}
                                        onChange={(e) => setNewStaff({ ...newStaff, role: e.target.value })}
                                        className="premium-select"
                                        style={{ background: '#f8fafc' }}
                                    >
                                        <option value="reception">Reception Node</option>
                                        <option value="housekeeping">Operations (HK)</option>
                                        <option value="admin">System Admin</option>
                                    </select>
                                </div>

                                <button type="submit" className="btn btn-primary full-width" style={{ marginTop: 'auto', padding: '1rem', height: 'auto' }}>
                                    Provision Account
                                </button>
                            </form>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* Reset Password Modal */}
            <AnimatePresence>
                {isResetModalOpen && (
                    <div className="modal-overlay" style={{
                        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                        background: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(4px)',
                        display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
                    }}>
                        <motion.div
                            className="modal-content"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            style={{
                                background: 'white', padding: '2.5rem', borderRadius: '1.25rem', width: '90%', maxWidth: '420px',
                                position: 'relative', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
                            }}
                        >
                            <button
                                onClick={() => {
                                    setIsResetModalOpen(false);
                                    setSelectedUser(null);
                                    setNewPassword('');
                                }}
                                style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', background: '#f1f5f9', border: 'none', cursor: 'pointer', color: '#64748b', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                            >
                                <X size={18} />
                            </button>

                            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                                <div style={{ width: '56px', height: '56px', background: '#eef2ff', color: '#6366f1', borderRadius: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
                                    <Key size={28} />
                                </div>
                                <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#1e293b' }}>Override Credentials</h3>
                                <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '0.5rem' }}>
                                    Updating access for <strong>{selectedUser?.name}</strong>
                                </p>
                            </div>

                            <form onSubmit={handleResetPassword}>
                                <div className="form-group" style={{ marginBottom: '2rem' }}>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: 700, color: '#475569' }}>New Access Token</label>
                                    <div style={{ position: 'relative' }}>
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            placeholder="Generate secure password"
                                            value={newPassword}
                                            onChange={(e) => setNewPassword(e.target.value)}
                                            style={{ width: '100%', padding: '0.875rem', borderRadius: '0.75rem', border: '1.5px solid #e2e8f0', background: '#f8fafc', fontSize: '0.95rem' }}
                                            required
                                            minLength="6"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            style={{ position: 'absolute', right: '0.875rem', top: '50%', transform: 'translateY(-50%)', border: 'none', background: 'none', cursor: 'pointer', color: '#64748b' }}
                                        >
                                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', gap: '1rem' }}>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIsResetModalOpen(false);
                                            setSelectedUser(null);
                                            setNewPassword('');
                                        }}
                                        className="btn-secondary"
                                        style={{ flex: 1, padding: '0.875rem', background: '#f1f5f9', border: 'none', borderRadius: '0.75rem', cursor: 'pointer', fontWeight: 700, color: '#475569' }}
                                    >
                                        Abort
                                    </button>
                                    <button
                                        type="submit"
                                        className="btn-primary"
                                        style={{ flex: 1, padding: '0.875rem', background: '#4f46e5', color: 'white', border: 'none', borderRadius: '0.75rem', cursor: 'pointer', fontWeight: 700, boxShadow: '0 4px 6px -1px rgba(79, 70, 229, 0.4)' }}
                                    >
                                        Apply Update
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default AdminUsers;
