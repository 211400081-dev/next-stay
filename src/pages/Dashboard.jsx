import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { bookingsAPI, authAPI, notificationsAPI, settingsAPI } from '../services/api';
import BookingCard from '../components/Dashboard/BookingCard';
import ReviewModal from '../components/Review/ReviewModal';
import { calculateRefund } from '../utils/bookingUtils';
import { getKarachiTodayISO, formatToPKT } from '../utils/dateUtils';
import './Dashboard.css';
import { User, Settings, LogOut, RefreshCw, Eye, EyeOff, Bell, Check, Trash2 } from 'lucide-react';

const Dashboard = () => {
    const { user, logout, setUser } = useAuth();
    const [activeTab, setActiveTab] = useState('upcoming');
    const [bookings, setBookings] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [notifLoading, setNotifLoading] = useState(false);
    const [error, setError] = useState('');
    const [settings, setSettings] = useState({
        hotelName: 'NextStay Hotel',
        currency: 'PKR',
        refundTier1Hours: 72,
        refundTier1Deduction: 30,
        refundTier2Hours: 48,
        refundTier2Deduction: 50
    });

    // Profile form state
    const [profileData, setProfileData] = useState({
        name: '',
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [profileLoading, setProfileLoading] = useState(false);
    const [profileMessage, setProfileMessage] = useState({ type: '', text: '' });
    const [showCurrPass, setShowCurrPass] = useState(false);
    const [showNewPass, setShowNewPass] = useState(false);
    const [showConfirmPass, setShowConfirmPass] = useState(false);

    // Review Modal State
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [selectedBookingForReview, setSelectedBookingForReview] = useState(null);

    // Initialize profile data when user loads
    useEffect(() => {
        if (user) {
            setProfileData(prev => ({ ...prev, name: user.name }));
        }
    }, [user]);

    // Fetch user's bookings
    const fetchBookings = async () => {
        if (!user) return;

        try {
            setLoading(true);
            setError('');
            const data = await bookingsAPI.getUserBookings(user._id);
            setBookings(data);
        } catch (err) {
            console.error('Error fetching bookings:', err);
            setError('Failed to load bookings. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const fetchNotifications = async () => {
        if (!user) return;
        try {
            setNotifLoading(true);
            const data = await notificationsAPI.getNotifications({ userId: user._id });
            setNotifications(data);
        } catch (err) {
            console.error('Error fetching notifications:', err);
        } finally {
            setNotifLoading(false);
        }
    };

    const fetchSettings = async () => {
        try {
            const data = await settingsAPI.getSettings();
            if (data) setSettings(data);
        } catch (err) {
            console.error('Error fetching settings:', err);
        }
    };

    useEffect(() => {
        fetchBookings();
        fetchNotifications();
        fetchSettings();
    }, [user]);

    if (!user) {
        return <div className="container section-padding">Please login to view dashboard.</div>;
    }

    // Separate bookings into upcoming and history using Karachi timezone
    const todayISO = getKarachiTodayISO();

    const upcomingBookings = bookings.filter(booking => {
        const checkOutISO = new Date(booking.checkOut).toISOString().split('T')[0];
        return checkOutISO >= todayISO && (booking.status === 'pending' || booking.status === 'confirmed');
    });

    const historyBookings = bookings.filter(booking => {
        const checkOutISO = new Date(booking.checkOut).toISOString().split('T')[0];
        return checkOutISO < todayISO || booking.status === 'cancelled' || booking.status === 'completed';
    });

    const formatDate = (dateString) => {
        return formatToPKT(dateString);
    };

    // Cancel booking handler with tiered refund logic
    const handleCancelBooking = async (bookingId) => {
        const booking = bookings.find(b => b._id === bookingId);
        if (!booking) return;

        const refundDetails = calculateRefund(booking, settings);

        let confirmMsg = `Are you sure you want to cancel this booking?`;

        if (refundDetails) {
            confirmMsg += `\n\n${refundDetails.message}`;
            if (refundDetails.deductionAmount > 0) {
                confirmMsg += `\n\nDeduction: ${settings.currency} ${refundDetails.deductionAmount.toFixed(2)}`;
                confirmMsg += `\nRefund: ${settings.currency} ${refundDetails.refundAmount.toFixed(2)}`;
            }
        }

        if (!window.confirm(confirmMsg)) {
            return;
        }

        try {
            await bookingsAPI.updateBookingStatus(bookingId, 'cancelled');
            setProfileMessage({ type: 'success', text: 'Booking cancelled successfully' });
            await fetchBookings();
        } catch (err) {
            console.error('Error cancelling booking:', err);
            alert('Failed to cancel booking. Please try again.');
        }
    };

    const handleMarkAsRead = async (id) => {
        try {
            await notificationsAPI.markAsRead(id);
            setNotifications(notifications.map(n => n._id === id ? { ...n, isRead: true } : n));
        } catch (err) {
            console.error('Error marking notification as read:', err);
        }
    };

    const handleDeleteNotification = async (id) => {
        try {
            await notificationsAPI.deleteNotification(id);
            setNotifications(notifications.filter(n => n._id !== id));
        } catch (err) {
            console.error('Error deleting notification:', err);
        }
    };

    // Download invoice handler
    const handleDownloadInvoice = (booking) => {
        // Create invoice HTML
        const invoiceHTML = `
<!DOCTYPE html>
<html>
<head>
    <style>
        body { font-family: Arial, sans-serif; padding: 40px; max-width: 800px; margin: 0 auto; }
        .header { text-align: center; margin-bottom: 40px; border-bottom: 3px solid #2563eb; padding-bottom: 20px; }
        .header h1 { color: #2563eb; margin: 0; }
        .invoice-details { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 30px; }
        .detail-box { background: #f8fafc; padding: 15px; border-radius: 8px; }
        .detail-box h3 { margin: 0 0 10px 0; color: #334155; font-size: 14px; }
        .detail-box p { margin: 5px 0; color: #64748b; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th, td { padding: 12px; text-align: left; border-bottom: 1px solid #e2e8f0; }
        th { background: #f1f5f9; color: #334155; font-weight: 600; }
        .total-row { font-weight: bold; font-size: 18px; background: #f8fafc; }
        .footer { margin-top: 40px; text-align: center; color: #64748b; font-size: 12px; }
    </style>
</head>
<body>
    <div class="header">
        <h1>${settings.hotelName.toUpperCase()}</h1>
        <p>Booking Invoice</p>
    </div>
    
    <div class="invoice-details">
        <div class="detail-box">
            <h3>Booking Information</h3>
            <p><strong>Booking ID:</strong> #${booking.id.slice(-8).toUpperCase()}</p>
            <p><strong>Status:</strong> ${booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}</p>
            <p><strong>Booking Date:</strong> ${formatToPKT(new Date())}</p>
        </div>
        <div class="detail-box">
            <h3>Guest Information</h3>
            <p><strong>Name:</strong> ${user.name}</p>
            <p><strong>Email:</strong> ${user.email}</p>
        </div>
    </div>

    <table>
        <thead>
            <tr>
                <th>Description</th>
                <th>Check-in</th>
                <th>Check-out</th>
                <th>Amount</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>${booking.roomName}</td>
                <td>${booking.checkIn}</td>
                <td>${booking.checkOut}</td>
                <td>${settings.currency} ${booking.totalAmount}</td>
            </tr>
            <tr class="total-row">
                <td colspan="3" style="text-align: right;">Total Amount:</td>
                <td>${settings.currency} ${booking.totalAmount}</td>
            </tr>
        </tbody>
    </table>

    <div class="footer">
        <p>Thank you for choosing ${settings.hotelName}!</p>
        <p>For any queries, contact us at ${settings.contactEmail || 'support@nextstay.com'}</p>
    </div>
</body>
</html>
        `;

        // Create a blob and download
        const blob = new Blob([invoiceHTML], { type: 'text/html' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `NextStay-Invoice-${booking.id.slice(-8).toUpperCase()}.html`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
    };

    return (
        <div className="dashboard-page section-padding">
            <div className="container dashboard-layout">
                {/* Sidebar / Profile Card */}
                <aside className="dashboard-sidebar">
                    <div className="profile-card">
                        <div className="profile-avatar">
                            {user.name.charAt(0)}
                        </div>
                        <h3>{user.name}</h3>
                        <p>{user.email}</p>

                        {/* Quick Stats */}
                        <div style={{ margin: '1.5rem 0', padding: '1rem', background: '#f8fafc', borderRadius: '0.5rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                <span style={{ color: '#64748b', fontSize: '0.9rem' }}>Total Bookings</span>
                                <strong style={{ color: '#2563eb' }}>{bookings.length}</strong>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ color: '#64748b', fontSize: '0.9rem' }}>Upcoming</span>
                                <strong style={{ color: '#10b981' }}>{upcomingBookings.length}</strong>
                            </div>
                        </div>

                        <div className="profile-actions">
                            <button className={`profile-nav-btn ${activeTab === 'notifications' ? 'active' : ''}`} onClick={() => setActiveTab('notifications')}>
                                <Bell size={18} /> Notifications
                                {notifications.filter(n => !n.isRead).length > 0 && (
                                    <span className="notif-badge">{notifications.filter(n => !n.isRead).length}</span>
                                )}
                            </button>
                            <button className={`profile-nav-btn ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => setActiveTab('profile')}>
                                <Settings size={18} /> Settings
                            </button>
                            <button className="profile-nav-btn logout-btn" onClick={logout}>
                                <LogOut size={18} /> Logout
                            </button>
                        </div>
                    </div>
                </aside>

                {/* Main Content */}
                <main className="dashboard-content">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <div className="dashboard-tabs">
                            <button
                                className={`tab-btn ${activeTab === 'upcoming' ? 'active' : ''}`}
                                onClick={() => setActiveTab('upcoming')}
                            >
                                Upcoming ({upcomingBookings.length})
                            </button>
                            <button
                                className={`tab-btn ${activeTab === 'history' ? 'active' : ''}`}
                                onClick={() => setActiveTab('history')}
                            >
                                History ({historyBookings.length})
                            </button>
                            <button
                                className={`tab-btn ${activeTab === 'notifications' ? 'active' : ''}`}
                                onClick={() => setActiveTab('notifications')}
                            >
                                Notifications ({notifications.length})
                            </button>
                        </div>
                        <button
                            onClick={() => {
                                fetchBookings();
                                fetchNotifications();
                                fetchSettings();
                            }}
                            disabled={loading}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                padding: '0.5rem 1rem',
                                border: '1px solid #e2e8f0',
                                background: 'white',
                                borderRadius: '0.5rem',
                                cursor: loading ? 'not-allowed' : 'pointer'
                            }}
                        >
                            <RefreshCw size={16} className={loading ? 'spin' : ''} />
                            Refresh
                        </button>
                    </div>

                    {error && (
                        <div style={{
                            padding: '1rem',
                            marginBottom: '1rem',
                            background: '#fee2e2',
                            color: '#dc2626',
                            borderRadius: '0.5rem'
                        }}>
                            {error}
                        </div>
                    )}

                    <div className="tab-content">
                        {activeTab === 'upcoming' && (
                            loading ? (
                                <div style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>
                                    <RefreshCw size={32} className="spin" style={{ margin: '0 auto 1rem' }} />
                                    <p>Loading bookings...</p>
                                </div>
                            ) : upcomingBookings.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>
                                    <p>No upcoming bookings</p>
                                    <button
                                        onClick={() => window.location.href = '/rooms'}
                                        className="btn btn-primary"
                                        style={{ marginTop: '1rem' }}
                                    >
                                        Browse Rooms
                                    </button>
                                </div>
                            ) : (
                                <div className="bookings-grid">
                                    {upcomingBookings.map(bk => (
                                        <BookingCard
                                            key={bk._id}
                                            booking={{
                                                id: bk._id,
                                                roomId: bk.room?._id,
                                                roomName: bk.room?.name || 'Room',
                                                roomImage: bk.room?.imageUrl || 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304',
                                                checkIn: formatDate(bk.checkIn),
                                                checkOut: formatDate(bk.checkOut),
                                                totalAmount: bk.totalPrice,
                                                status: bk.status
                                            }}
                                            isHistory={false}
                                            onCancel={handleCancelBooking}
                                            onDownloadInvoice={handleDownloadInvoice}
                                        />
                                    ))}
                                </div>
                            )
                        )}

                        {activeTab === 'history' && (
                            loading ? (
                                <div style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>
                                    <RefreshCw size={32} className="spin" style={{ margin: '0 auto 1rem' }} />
                                    <p>Loading bookings...</p>
                                </div>
                            ) : historyBookings.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>
                                    <p>No booking history</p>
                                </div>
                            ) : (
                                <div className="bookings-grid">
                                    {historyBookings.map(bk => (
                                        <BookingCard
                                            key={bk._id}
                                            booking={{
                                                id: bk._id,
                                                roomId: bk.room?._id,
                                                roomName: bk.room?.name || 'Room',
                                                roomImage: bk.room?.imageUrl || 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304',
                                                checkIn: formatDate(bk.checkIn),
                                                checkOut: formatDate(bk.checkOut),
                                                totalAmount: bk.totalPrice,
                                                status: bk.status,
                                                isReviewed: bk.isReviewed
                                            }}
                                            isHistory={true}
                                            onCancel={handleCancelBooking}
                                            onDownloadInvoice={handleDownloadInvoice}
                                            onLeaveReview={(booking) => {
                                                const modalData = {
                                                    ...booking,
                                                    id: bk._id,
                                                    room: bk.room?._id,
                                                    user: user._id
                                                };
                                                setSelectedBookingForReview(modalData);
                                                setShowReviewModal(true);
                                            }}
                                        />
                                    ))}
                                </div>
                            )
                        )}

                        {showReviewModal && (
                            <ReviewModal
                                booking={selectedBookingForReview}
                                onClose={() => setShowReviewModal(false)}
                                onSuccess={() => {
                                    setProfileMessage({ type: 'success', text: 'Thank you for your review!' });
                                    setShowReviewModal(false);
                                    fetchBookings();
                                }}
                            />
                        )}

                        {activeTab === 'profile' && (

                            <div className="profile-settings-form">
                                <h2>Profile Settings</h2>

                                {profileMessage.text && (
                                    <div style={{
                                        padding: '1rem',
                                        marginBottom: '1rem',
                                        background: profileMessage.type === 'success' ? '#d1fae5' : '#fee2e2',
                                        color: profileMessage.type === 'success' ? '#065f46' : '#dc2626',
                                        borderRadius: '0.5rem'
                                    }}>
                                        {profileMessage.text}
                                    </div>
                                )}

                                <form className="settings-form" onSubmit={async (e) => {
                                    e.preventDefault();
                                    setProfileMessage({ type: '', text: '' });

                                    // Validation
                                    if (!profileData.name.trim()) {
                                        setProfileMessage({ type: 'error', text: 'Name is required' });
                                        return;
                                    }

                                    if (profileData.newPassword) {
                                        if (!profileData.currentPassword) {
                                            setProfileMessage({ type: 'error', text: 'Current password is required to change password' });
                                            return;
                                        }
                                        if (profileData.newPassword !== profileData.confirmPassword) {
                                            setProfileMessage({ type: 'error', text: 'New passwords do not match' });
                                            return;
                                        }
                                        if (profileData.newPassword.length < 6) {
                                            setProfileMessage({ type: 'error', text: 'New password must be at least 6 characters' });
                                            return;
                                        }
                                    }

                                    try {
                                        setProfileLoading(true);
                                        const updateData = {
                                            name: profileData.name
                                        };

                                        // Only include password fields if user is actually changing password
                                        if (profileData.newPassword && profileData.newPassword.trim()) {
                                            updateData.currentPassword = profileData.currentPassword;
                                            updateData.newPassword = profileData.newPassword;
                                        }

                                        const response = await authAPI.updateProfile(updateData);

                                        // Update user in context
                                        setUser(response.user);

                                        setProfileMessage({ type: 'success', text: 'Profile updated successfully!' });

                                        // Clear password fields
                                        setProfileData(prev => ({
                                            ...prev,
                                            currentPassword: '',
                                            newPassword: '',
                                            confirmPassword: ''
                                        }));
                                    } catch (err) {
                                        console.error('Profile update error:', err);
                                        setProfileMessage({
                                            type: 'error',
                                            text: err.response?.data?.message || 'Failed to update profile'
                                        });
                                    } finally {
                                        setProfileLoading(false);
                                    }
                                }}>
                                    <div className="form-group">
                                        <label>Full Name</label>
                                        <input
                                            type="text"
                                            value={profileData.name}
                                            onChange={(e) => setProfileData(prev => ({ ...prev, name: e.target.value }))}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Email</label>
                                        <input type="email" value={user.email} disabled />
                                        <small style={{ color: '#64748b', fontSize: '0.85rem' }}>Email cannot be changed</small>
                                    </div>

                                    <hr style={{ margin: '2rem 0', border: 'none', borderTop: '1px solid #e2e8f0' }} />
                                    <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>Change Password</h3>

                                    <div className="form-group">
                                        <label>Current Password</label>
                                        <input
                                            type={showCurrPass ? "text" : "password"}
                                            value={profileData.currentPassword}
                                            onChange={(e) => setProfileData(prev => ({ ...prev, currentPassword: e.target.value }))}
                                            placeholder="Enter current password"
                                        />
                                        <button
                                            type="button"
                                            className="password-toggle"
                                            onClick={() => setShowCurrPass(!showCurrPass)}
                                            style={{ top: '65%' }}
                                        >
                                            {showCurrPass ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                    <div className="form-group">
                                        <label>New Password</label>
                                        <input
                                            type={showNewPass ? "text" : "password"}
                                            value={profileData.newPassword}
                                            onChange={(e) => setProfileData(prev => ({ ...prev, newPassword: e.target.value }))}
                                            placeholder="Leave blank to keep current"
                                        />
                                        <button
                                            type="button"
                                            className="password-toggle"
                                            onClick={() => setShowNewPass(!showNewPass)}
                                            style={{ top: '65%' }}
                                        >
                                            {showNewPass ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                    <div className="form-group">
                                        <label>Confirm New Password</label>
                                        <input
                                            type={showConfirmPass ? "text" : "password"}
                                            value={profileData.confirmPassword}
                                            onChange={(e) => setProfileData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                                            placeholder="Confirm new password"
                                        />
                                        <button
                                            type="button"
                                            className="password-toggle"
                                            onClick={() => setShowConfirmPass(!showConfirmPass)}
                                            style={{ top: '65%' }}
                                        >
                                            {showConfirmPass ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                    <button
                                        className="btn btn-primary"
                                        type="submit"
                                        disabled={profileLoading}
                                    >
                                        {profileLoading ? 'Saving...' : 'Save Changes'}
                                    </button>
                                </form>
                            </div>
                        )}

                        {activeTab === 'notifications' && (
                            <div className="notifications-tab">
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                                    <h2>Your Notifications</h2>
                                    {notifications.length > 0 && (
                                        <button
                                            className="btn btn-outline btn-sm"
                                            onClick={() => notifications.forEach(n => !n.isRead && handleMarkAsRead(n._id))}
                                        >
                                            Mark All as Read
                                        </button>
                                    )}
                                </div>

                                {notifLoading ? (
                                    <div style={{ textAlign: 'center', padding: '2rem' }}>
                                        <RefreshCw size={24} className="spin" />
                                    </div>
                                ) : notifications.length === 0 ? (
                                    <div className="empty-state">
                                        <Bell size={48} color="#e2e8f0" />
                                        <p>No notifications yet</p>
                                    </div>
                                ) : (
                                    <div className="notifications-list">
                                        {notifications.map(notif => (
                                            <div key={notif._id} className={`notification-item ${notif.isRead ? 'read' : 'unread'}`}>
                                                <div className="notification-icon">
                                                    <Bell size={20} />
                                                </div>
                                                <div className="notification-content">
                                                    <div className="notification-header">
                                                        <h4>{notif.title}</h4>
                                                        <span className="notif-time">{formatToPKT(notif.createdAt)}</span>
                                                    </div>
                                                    <p>{notif.message}</p>
                                                    <div className="notification-actions">
                                                        {!notif.isRead && (
                                                            <button onClick={() => handleMarkAsRead(notif._id)} className="action-btn read-btn" title="Mark as read">
                                                                <Check size={16} />
                                                            </button>
                                                        )}
                                                        <button onClick={() => handleDeleteNotification(notif._id)} className="action-btn delete-btn" title="Delete">
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Dashboard;
