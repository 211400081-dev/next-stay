import React, { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, BedDouble, CalendarCheck, Users, FileText, LogOut, Bell, Search, Menu, Settings, MessageSquare } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { notificationsAPI } from '../../services/api';
import '../../pages/Admin/Admin.css'; // Importing shared admin styles

const AdminLayout = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { logout } = useAuth();
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [notifCount, setNotifCount] = useState(0);

    const isActive = (path) => location.pathname === path;

    React.useEffect(() => {
        const fetchCount = async () => {
            try {
                const data = await notificationsAPI.getNotifications('admin', true);
                setNotifCount(data.length);
            } catch (err) {
                console.error('Error fetching notif count:', err);
            }
        };
        fetchCount();
        const interval = setInterval(fetchCount, 10000); // Check every 10s
        return () => clearInterval(interval);
    }, []);

    const handleLogout = () => {
        if (window.confirm('Are you sure you want to logout?')) {
            logout();
            navigate('/auth');
        }
    };

    return (
        <div className="admin-container">
            {/* Sidebar */}
            <aside className={`admin-sidebar ${isSidebarOpen ? 'open' : 'closed'}`}>
                <div className="sidebar-header">
                    <span className="logo-text">Next-Admin</span>
                </div>

                <nav className="sidebar-nav">
                    <Link to="/admin" className={`nav-item ${isActive('/admin') ? 'active' : ''}`}>
                        <LayoutDashboard size={20} />
                        <span>Dashboard</span>
                    </Link>
                    <Link to="/admin/rooms" className={`nav-item ${isActive('/admin/rooms') ? 'active' : ''}`}>
                        <BedDouble size={20} />
                        <span>Rooms</span>
                    </Link>
                    <Link to="/admin/bookings" className={`nav-item ${isActive('/admin/bookings') ? 'active' : ''}`}>
                        <CalendarCheck size={20} />
                        <span>Bookings</span>
                    </Link>
                    <Link to="/admin/users" className={`nav-item ${isActive('/admin/users') ? 'active' : ''}`}>
                        <Users size={20} />
                        <span>Users</span>
                    </Link>
                    <Link to="/admin/reports" className={`nav-item ${isActive('/admin/reports') ? 'active' : ''}`}>
                        <FileText size={20} />
                        <span>Reports</span>
                    </Link>
                    <Link to="/admin/reviews" className={`nav-item ${isActive('/admin/reviews') ? 'active' : ''}`}>
                        <MessageSquare size={20} />
                        <span>Reviews</span>
                    </Link>
                    <Link to="/admin/settings" className={`nav-item ${isActive('/admin/settings') ? 'active' : ''}`}>
                        <Settings size={20} />
                        <span>Settings</span>
                    </Link>
                </nav>

                <div className="sidebar-footer">
                    <button className="nav-item logout-item" onClick={handleLogout}>
                        <LogOut size={20} />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <div className="admin-main">
                {/* Topbar */}
                {/* Topbar - Only on Dashboard */}
                {location.pathname === '/admin' && (
                    <header className="admin-topbar">
                        <div className="topbar-left">
                            <button className="menu-toggle" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
                                <Menu size={24} />
                            </button>
                            <div className="search-box">
                                <Search size={18} />
                                <input type="text" placeholder="Search..." />
                            </div>
                        </div>

                        <div className="topbar-right">
                            <button
                                className="icon-btn"
                                onClick={() => navigate('/admin/notifications')}
                                style={{ position: 'relative' }}
                            >
                                <Bell size={20} />
                                {notifCount > 0 && <span className="badge-dot" style={{ background: '#ef4444' }}>{notifCount}</span>}
                            </button>
                            <div className="admin-profile">
                                <div className="admin-avatar">A</div>
                                <div className="admin-info">
                                    <span className="admin-name">Admin User</span>
                                    <span className="admin-role">Super Admin</span>
                                </div>
                            </div>
                        </div>
                    </header>
                )}

                {/* Page Content */}
                <main className="admin-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;
