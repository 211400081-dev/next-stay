import React, { useState, useEffect } from 'react';
import { Save, Building, CreditCard, Clock, Percent, RefreshCw, Lock, Key, Eye, EyeOff, ShieldCheck, Mail, Phone, Globe, Info, BellRing } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authAPI, settingsAPI } from '../../services/api';
import { motion, AnimatePresence } from 'framer-motion';

const AdminSettings = () => {
    const [settings, setSettings] = useState({
        hotelName: '',
        contactEmail: '',
        phone: '',
        currency: 'PKR',
        taxRate: 16,
        checkInTime: '14:00',
        checkOutTime: '11:00',
        payAtHotelLimit: 5,
        refundTier1Hours: 72,
        refundTier1Deduction: 30,
        refundTier2Hours: 48,
        refundTier2Deduction: 50,
        enableStripe: false,
        enablePayPal: false,
        enableCash: true
    });

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    // Password change state
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [passwordLoading, setPasswordLoading] = useState(false);
    const [passwordMessage, setPasswordMessage] = useState({ type: '', text: '' });
    const [showCurrPass, setShowCurrPass] = useState(false);
    const [showNewPass, setShowNewPass] = useState(false);
    const [showConfirmPass, setShowConfirmPass] = useState(false);
    const { user } = useAuth();

    const fetchSettings = async (showLoading = false) => {
        try {
            if (showLoading) setLoading(true);
            const data = await settingsAPI.getSettings();
            if (data) setSettings(data);
        } catch (err) {
            console.error('Error fetching settings:', err);
        } finally {
            if (showLoading) setLoading(false);
        }
    };

    // Load settings from API on mount and poll
    useEffect(() => {
        fetchSettings(true);
        const interval = setInterval(() => fetchSettings(false), 10000);
        return () => clearInterval(interval);
    }, []);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setSettings({
            ...settings,
            [name]: type === 'checkbox' ? checked : value
        });
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            await settingsAPI.updateSettings(settings);
            setMessage({ type: 'success', text: 'Settings saved successfully! Changes are now live.' });
            setTimeout(() => setMessage({ type: '', text: '' }), 5000);
        } catch (err) {
            setMessage({ type: 'error', text: 'Failed to save settings' });
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordChange = (e) => {
        const { name, value } = e.target;
        setPasswordData({ ...passwordData, [name]: value });
        setPasswordMessage({ type: '', text: '' });
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        setPasswordLoading(true);
        setPasswordMessage({ type: '', text: '' });

        // Validation
        if (passwordData.newPassword.length < 6) {
            setPasswordMessage({ type: 'error', text: 'New password must be at least 6 characters long' });
            setPasswordLoading(false);
            return;
        }

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setPasswordMessage({ type: 'error', text: 'New passwords do not match' });
            setPasswordLoading(false);
            return;
        }

        if (!passwordData.currentPassword) {
            setPasswordMessage({ type: 'error', text: 'Current password is required' });
            setPasswordLoading(false);
            return;
        }

        try {
            await authAPI.updateProfile({
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword
            });

            setPasswordMessage({ type: 'success', text: 'Password changed successfully!' });
            setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
            setTimeout(() => setPasswordMessage({ type: '', text: '' }), 5000);
        } catch (err) {
            const errorMsg = err.response?.data?.message || 'Failed to change password';
            setPasswordMessage({ type: 'error', text: errorMsg });
        } finally {
            setPasswordLoading(false);
        }
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const sectionVariants = {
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
            <motion.div className="dashboard-header" variants={sectionVariants} style={{ maxWidth: '800px', margin: '0 auto 2.5rem' }}>
                <div className="dashboard-header-info">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <Globe size={28} color="#6366f1" />
                        <h1>System configuration</h1>
                    </div>
                    <p>Manage hotel identity, policies, and payment preferences</p>
                </div>
            </motion.div>

            <AnimatePresence mode="wait">
                {message.text && (
                    <motion.div
                        initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                        animate={{ opacity: 1, height: 'auto', marginBottom: '1.5rem' }}
                        exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                        className={message.type === 'success' ? 'success-alert' : 'error-alert'}
                        style={{ maxWidth: '800px', margin: '0 auto 1.5rem' }}
                    >
                        {message.type === 'success' ? <ShieldCheck size={18} /> : <Info size={18} />}
                        <span>{message.text}</span>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="settings-container" style={{ maxWidth: '800px', margin: '0 auto' }}>
                <form onSubmit={handleSave}>
                    {/* General Settings */}
                    <motion.div className="settings-section-card" variants={sectionVariants}>
                        <div className="settings-header">
                            <Building className="text-primary" size={24} />
                            <h2>General Information</h2>
                        </div>
                        <div className="settings-form-grid">
                            <div className="form-group">
                                <label className="flex items-center gap-2">
                                    <Building size={14} /> Hotel Name
                                </label>
                                <input
                                    type="text"
                                    name="hotelName"
                                    value={settings.hotelName}
                                    onChange={handleChange}
                                    placeholder="e.g. Next-Stay Grand Hotel"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label className="flex items-center gap-2">
                                    <Globe size={14} /> Base Currency
                                </label>
                                <select name="currency" value={settings.currency} onChange={handleChange}>
                                    <option value="PKR">PKR (₨)</option>
                                    <option value="USD">USD ($)</option>
                                    <option value="EUR">EUR (€)</option>
                                    <option value="GBP">GBP (£)</option>
                                    <option value="INR">INR (₹)</option>
                                    <option value="AED">AED (د.إ)</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="flex items-center gap-2">
                                    <Mail size={14} /> Contact Email
                                </label>
                                <input
                                    type="email"
                                    name="contactEmail"
                                    value={settings.contactEmail}
                                    onChange={handleChange}
                                    placeholder="hotel@example.com"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label className="flex items-center gap-2">
                                    <Phone size={14} /> Support Phone
                                </label>
                                <input
                                    type="text"
                                    name="phone"
                                    value={settings.phone}
                                    onChange={handleChange}
                                    placeholder="+92 300 1234567"
                                    required
                                />
                            </div>
                        </div>
                    </motion.div>

                    {/* Policies */}
                    <motion.div className="settings-section-card" variants={sectionVariants}>
                        <div className="settings-header">
                            <Clock className="text-primary" size={24} />
                            <h2>Operation Policies</h2>
                        </div>
                        <div className="settings-form-grid">
                            <div className="form-group">
                                <label>Standard Check-in</label>
                                <input
                                    type="time"
                                    name="checkInTime"
                                    value={settings.checkInTime}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Standard Check-out</label>
                                <input
                                    type="time"
                                    name="checkOutTime"
                                    value={settings.checkOutTime}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label className="flex items-center gap-2">
                                    VAT/Tax Percentage (%) <Percent size={14} />
                                </label>
                                <input
                                    type="number"
                                    name="taxRate"
                                    value={settings.taxRate}
                                    onChange={handleChange}
                                    min="0"
                                    max="100"
                                    step="0.01"
                                    required
                                />
                                <small className="helper-text">Applied to all gross bookings</small>
                            </div>
                        </div>
                    </motion.div>

                    {/* Cancellation & Refund Rules */}
                    <motion.div className="settings-section-card" variants={sectionVariants}>
                        <div className="settings-header">
                            <ShieldCheck className="text-primary" size={24} />
                            <h2>Cancellation & Refunds</h2>
                        </div>
                        <div className="settings-form-grid">
                            <div className="form-group">
                                <label>Booking Wait-time (Hours)</label>
                                <input
                                    type="number"
                                    name="payAtHotelLimit"
                                    value={settings.payAtHotelLimit}
                                    onChange={handleChange}
                                    min="1"
                                    required
                                />
                                <small className="helper-text">
                                    Auto-cancel unpaid after {settings.payAtHotelLimit}h
                                </small>
                            </div>
                            <div className="form-group">
                                <label>Tier 1 Refund Limit (h)</label>
                                <input
                                    type="number"
                                    name="refundTier1Hours"
                                    value={settings.refundTier1Hours}
                                    onChange={handleChange}
                                    min="1"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Tier 1 Deduction (%)</label>
                                <input
                                    type="number"
                                    name="refundTier1Deduction"
                                    value={settings.refundTier1Deduction}
                                    onChange={handleChange}
                                    min="0"
                                    max="100"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Tier 2 Refund Limit (h)</label>
                                <input
                                    type="number"
                                    name="refundTier2Hours"
                                    value={settings.refundTier2Hours}
                                    onChange={handleChange}
                                    min="1"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Tier 2 Deduction (%)</label>
                                <input
                                    type="number"
                                    name="refundTier2Deduction"
                                    value={settings.refundTier2Deduction}
                                    onChange={handleChange}
                                    min="0"
                                    max="100"
                                    required
                                />
                            </div>
                        </div>
                    </motion.div>

                    {/* Payment Methods */}
                    <motion.div className="settings-section-card" variants={sectionVariants}>
                        <div className="settings-header">
                            <CreditCard className="text-primary" size={24} />
                            <h2>Payment Preferences</h2>
                        </div>
                        <div className="flex flex-col gap-4" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div className="payment-method-toggle" onClick={() => handleChange({ target: { name: 'enableStripe', type: 'checkbox', checked: !settings.enableStripe } })}>
                                <div className="payment-method-info">
                                    <h4>Credit/Debit Card (Stripe)</h4>
                                    <p>Global card processing gateway</p>
                                </div>
                                <label className="switch" onClick={(e) => e.stopPropagation()}>
                                    <input
                                        type="checkbox"
                                        name="enableStripe"
                                        checked={settings.enableStripe}
                                        onChange={handleChange}
                                    />
                                    <span className="slider"></span>
                                </label>
                            </div>

                            <div className="payment-method-toggle" onClick={() => handleChange({ target: { name: 'enablePayPal', type: 'checkbox', checked: !settings.enablePayPal } })}>
                                <div className="payment-method-info">
                                    <h4>PayPal Economy</h4>
                                    <p>Safe digital wallet payments</p>
                                </div>
                                <label className="switch" onClick={(e) => e.stopPropagation()}>
                                    <input
                                        type="checkbox"
                                        name="enablePayPal"
                                        checked={settings.enablePayPal}
                                        onChange={handleChange}
                                    />
                                    <span className="slider"></span>
                                </label>
                            </div>

                            <div className="payment-method-toggle" onClick={() => handleChange({ target: { name: 'enableCash', type: 'checkbox', checked: !settings.enableCash } })}>
                                <div className="payment-method-info">
                                    <h4>Pay at Property (Cash)</h4>
                                    <p>On-site billing during check-in</p>
                                </div>
                                <label className="switch" onClick={(e) => e.stopPropagation()}>
                                    <input
                                        type="checkbox"
                                        name="enableCash"
                                        checked={settings.enableCash}
                                        onChange={handleChange}
                                    />
                                    <span className="slider"></span>
                                </label>
                            </div>
                        </div>
                    </motion.div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '3rem' }}>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            style={{ padding: '0 2.5rem', height: '52px', fontSize: '1.1rem', fontWeight: '700' }}
                            disabled={loading}
                        >
                            {loading ? <RefreshCw size={20} className="spin" /> : <Save size={20} />}
                            {loading ? 'Propagating...' : 'Commit Changes'}
                        </button>
                    </div>
                </form>

                {/* Account Security */}
                <motion.div className="settings-section-card" variants={sectionVariants}>
                    <div className="settings-header">
                        <Lock className="text-primary" size={24} />
                        <h2>Global override security</h2>
                    </div>

                    <AnimatePresence mode="wait">
                        {passwordMessage.text && (
                            <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className={passwordMessage.type === 'success' ? 'success-alert' : 'error-alert'}
                                style={{ fontSize: '0.9rem', marginBottom: '1.5rem' }}
                            >
                                {passwordMessage.text}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <form onSubmit={handlePasswordSubmit} className="security-form">
                        <div className="form-group">
                            <label>Current Master Password</label>
                            <div className="password-input-wrapper">
                                <input
                                    type={showCurrPass ? "text" : "password"}
                                    name="currentPassword"
                                    value={passwordData.currentPassword}
                                    onChange={handlePasswordChange}
                                    placeholder="Verify existing identity"
                                    required
                                />
                                <button
                                    type="button"
                                    className="password-eye-btn"
                                    onClick={() => setShowCurrPass(!showCurrPass)}
                                >
                                    {showCurrPass ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>
                        <div className="form-group">
                            <label>New System Password</label>
                            <div className="password-input-wrapper">
                                <input
                                    type={showNewPass ? "text" : "password"}
                                    name="newPassword"
                                    value={passwordData.newPassword}
                                    onChange={handlePasswordChange}
                                    placeholder="Minimum 6 characters recommended"
                                    required
                                />
                                <button
                                    type="button"
                                    className="password-eye-btn"
                                    onClick={() => setShowNewPass(!showNewPass)}
                                >
                                    {showNewPass ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>
                        <div className="form-group">
                            <label>Confirm Authority</label>
                            <div className="password-input-wrapper">
                                <input
                                    type={showConfirmPass ? "text" : "password"}
                                    name="confirmPassword"
                                    value={passwordData.confirmPassword}
                                    onChange={handlePasswordChange}
                                    placeholder="Repeat new password"
                                    required
                                />
                                <button
                                    type="button"
                                    className="password-eye-btn"
                                    onClick={() => setShowConfirmPass(!showConfirmPass)}
                                >
                                    {showConfirmPass ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>
                        <button
                            type="submit"
                            className="btn"
                            style={{
                                marginTop: '1rem',
                                padding: '0 1.5rem',
                                height: '45px',
                                fontWeight: '700',
                                background: '#6366f1',
                                color: 'white',
                                border: 'none',
                                borderRadius: '0.5rem',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem'
                            }}
                            disabled={passwordLoading}
                        >
                            {passwordLoading ? <RefreshCw size={18} className="spin" /> : <Key size={18} />}
                            {passwordLoading ? 'Updating...' : 'Update Authority'}
                        </button>
                    </form>
                </motion.div>
            </div>
        </motion.div>
    );
};

export default AdminSettings;
