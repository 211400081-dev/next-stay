import React from 'react';
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Calendar, CreditCard, Users, LogOut, Bell, CheckCircle, AlertTriangle, Home } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import '../../pages/Reception/Reception.css';

const ReceptionLayout = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { logout, user } = useAuth();
    const isDashboard = location.pathname === '/Receptionist';

    const handleLogout = () => {
        if (window.confirm('Are you sure you want to logout?')) {
            logout();
            navigate('/auth');
        }
    };

    return (
        <div className="reception-container">
            {/* Sidebar */}
            <aside className="reception-sidebar">
                <div className="reception-logo">
                    Front Desk
                </div>
                <nav className="reception-nav">
                    <NavLink to="/Receptionist" end className={({ isActive }) => `rec-nav-item ${isActive ? 'active' : ''}`}>
                        <LayoutDashboard size={20} /> Dashboard
                    </NavLink>
                    <NavLink to="/Receptionist/calendar" className={({ isActive }) => `rec-nav-item ${isActive ? 'active' : ''}`}>
                        <Calendar size={20} /> Calendar
                    </NavLink>
                    <NavLink to="/Receptionist/billing" className={({ isActive }) => `rec-nav-item ${isActive ? 'active' : ''}`}>
                        <CreditCard size={20} /> Billing
                    </NavLink>
                    <NavLink to="/Receptionist/guests" className={({ isActive }) => `rec-nav-item ${isActive ? 'active' : ''}`}>
                        <Users size={20} /> Guests
                    </NavLink>
                </nav>
                <div className="sidebar-footer">
                    <button className="nav-item logout-item" onClick={handleLogout}>
                        <LogOut size={20} /> Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="reception-main">
                <div className="reception-content">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default ReceptionLayout;
