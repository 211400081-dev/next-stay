import React, { useState } from 'react';
import { User, Mail, Lock, Phone, ArrowRight, Eye, EyeOff } from 'lucide-react';
import './Auth.css';

import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';

const Auth = () => {
    const { login, register } = useAuth();
    const navigate = useNavigate();
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        password: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError(''); // Clear error on input change
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            if (isLogin) {
                // Login
                const result = await login({
                    email: formData.email,
                    password: formData.password
                });

                if (result.success) {
                    // Role-based redirect
                    const userRole = result.user.role;

                    switch (userRole) {
                        case 'admin':
                            navigate('/admin');
                            break;
                        case 'reception':
                            navigate('/receptionist');
                            break;
                        case 'housekeeping':
                            navigate('/housekeeping');
                            break;
                        case 'guest':
                        default:
                            navigate('/'); // Regular users go to home
                            break;
                    }
                } else {
                    setError(result.error || 'Login failed');
                }
            } else {
                // Register Validation
                const phoneRegex = /^\d{11}$/;
                if (!phoneRegex.test(formData.phone)) {
                    setError('Phone number must be exactly 11 digits');
                    setLoading(false);
                    return;
                }

                const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
                if (!passwordRegex.test(formData.password)) {
                    setError('Password must be at least 8 characters long and include uppercase, lowercase, number, and special character');
                    setLoading(false);
                    return;
                }

                // Register
                const result = await register({
                    name: formData.name,
                    email: formData.email,
                    phone: formData.phone,
                    password: formData.password
                });

                if (result.success) {
                    navigate('/'); // Redirect to Home
                } else {
                    setError(result.error || 'Registration failed');
                }
            }
        } catch (err) {
            setError('An unexpected error occurred');
            console.error('Auth error:', err);
        } finally {
            setLoading(false);
        }
    };

    const toggleMode = () => {
        setIsLogin(!isLogin);
        // Reset form on toggle
        setFormData({ name: '', email: '', phone: '', password: '' });
        setError('');
    };

    const [showForgot, setShowForgot] = useState(false);
    const [resetEmail, setResetEmail] = useState('');
    const [forgotLoading, setForgotLoading] = useState(false);
    const [forgotMessage, setForgotMessage] = useState('');
    const [forgotError, setForgotError] = useState('');

    const handleForgotSubmit = async (e) => {
        e.preventDefault();
        setForgotLoading(true);
        setForgotError('');
        setForgotMessage('');

        try {
            const response = await authAPI.forgotPassword(resetEmail);
            setForgotMessage(response.message);

            // Show reset link in development
            if (response.resetLink) {
                console.log('Password Reset Link:', response.resetLink);
                setForgotMessage(
                    `${response.message}\n\nDEVELOPMENT MODE: Check console for reset link or copy this:\n${response.resetLink}`
                );
            }

            // Close modal after 5 seconds
            setTimeout(() => {
                setShowForgot(false);
                setResetEmail('');
                setForgotMessage('');
            }, 5000);
        } catch (err) {
            setForgotError(err.response?.data?.message || 'Failed to send reset email');
        } finally {
            setForgotLoading(false);
        }
    };

    return (
        <div className="auth-container">
            {showForgot && (
                <div className="modal-overlay" style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
                }}>
                    <div className="modal-content" style={{ background: 'white', padding: '2rem', borderRadius: '1rem', width: '90%', maxWidth: '500px' }}>
                        <h3>Reset Password</h3>
                        <p style={{ marginBottom: '1rem', color: '#64748b' }}>Enter your email to receive a reset link.</p>

                        {forgotMessage && (
                            <div style={{
                                padding: '0.75rem',
                                marginBottom: '1rem',
                                background: '#dcfce7',
                                color: '#166534',
                                borderRadius: '0.5rem',
                                fontSize: '0.9rem',
                                whiteSpace: 'pre-wrap'
                            }}>
                                {forgotMessage}
                            </div>
                        )}

                        {forgotError && (
                            <div style={{
                                padding: '0.75rem',
                                marginBottom: '1rem',
                                background: '#fee2e2',
                                color: '#dc2626',
                                borderRadius: '0.5rem',
                                fontSize: '0.9rem'
                            }}>
                                {forgotError}
                            </div>
                        )}

                        <form onSubmit={handleForgotSubmit}>
                            <input
                                type="email"
                                placeholder="Enter your email"
                                value={resetEmail}
                                onChange={(e) => setResetEmail(e.target.value)}
                                style={{ width: '100%', padding: '0.75rem', marginBottom: '1rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0' }}
                                required
                                disabled={forgotLoading}
                            />
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowForgot(false);
                                        setForgotError('');
                                        setForgotMessage('');
                                        setResetEmail('');
                                    }}
                                    className="btn-secondary"
                                    style={{ flex: 1, padding: '0.75rem', background: '#f1f5f9', border: 'none', borderRadius: '0.5rem', cursor: 'pointer' }}
                                    disabled={forgotLoading}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="btn-primary"
                                    style={{ flex: 1, padding: '0.75rem', background: '#2563eb', color: 'white', border: 'none', borderRadius: '0.5rem', cursor: 'pointer' }}
                                    disabled={forgotLoading}
                                >
                                    {forgotLoading ? 'Sending...' : 'Send Link'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="auth-card">
                <div className="auth-header">
                    <h2>{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
                    <p>{isLogin ? 'Enter your details to access your account' : 'Sign up to start your journey with us'}</p>
                </div>

                <form onSubmit={handleSubmit} className="auth-form">
                    {!isLogin && (
                        <div className="form-group">
                            <div className="input-icon"><User size={20} /></div>
                            <input
                                type="text"
                                name="name"
                                placeholder="Full Name"
                                value={formData.name}
                                onChange={handleChange}
                                required={!isLogin}
                            />
                        </div>
                    )}

                    <div className="form-group">
                        <div className="input-icon"><Mail size={20} /></div>
                        <input
                            type="email"
                            name="email"
                            placeholder="Email Address"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    {!isLogin && (
                        <div className="form-group">
                            <div className="input-icon"><Phone size={20} /></div>
                            <input
                                type="tel"
                                name="phone"
                                placeholder="Phone Number"
                                value={formData.phone}
                                onChange={handleChange}
                                required={!isLogin}
                            />
                        </div>
                    )}

                    <div className="form-group">
                        <div className="input-icon"><Lock size={20} /></div>
                        <input
                            type={showPassword ? "text" : "password"}
                            name="password"
                            placeholder="Password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                        <button
                            type="button"
                            className="password-toggle"
                            onClick={() => setShowPassword(!showPassword)}
                            aria-label={showPassword ? "Hide password" : "Show password"}
                        >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>

                    {isLogin && (
                        <div style={{ textAlign: 'right', marginBottom: '1rem' }}>
                            <button type="button" onClick={() => setShowForgot(true)} style={{ background: 'none', border: 'none', color: '#2563eb', cursor: 'pointer', fontSize: '0.9rem', fontWeight: 500 }}>
                                Forgot Password?
                            </button>
                        </div>
                    )}

                    {error && (
                        <div style={{
                            padding: '0.75rem',
                            marginBottom: '1rem',
                            background: '#fee2e2',
                            color: '#dc2626',
                            borderRadius: '0.5rem',
                            fontSize: '0.9rem'
                        }}>
                            {error}
                        </div>
                    )}

                    <button type="submit" className="auth-btn btn-primary" disabled={loading}>
                        {loading ? 'Please wait...' : (isLogin ? 'Sign In' : 'Sign Up')}
                        {!loading && <ArrowRight size={20} />}
                    </button>
                </form>

                <div className="auth-footer">
                    <p>
                        {isLogin ? "Don't have an account?" : "Already have an account?"}
                        <button onClick={toggleMode} className="toggle-btn">
                            {isLogin ? 'Register Now' : 'Login'}
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Auth;
