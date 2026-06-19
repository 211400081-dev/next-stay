import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { ClipboardList, List, Menu, LogOut, History } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { housekeepingAPI } from '../../services/api';
import '../../pages/Housekeeping/Housekeeping.css';

const HousekeepingLayout = () => {
    const navigate = useNavigate();
    const { logout, user } = useAuth();
    const [counts, setCounts] = useState({ tasks: 0, records: 0 });

    const fetchCounts = async () => {
        try {
            const tasks = await housekeepingAPI.getTasks();
            const records = await housekeepingAPI.getMyRecords();
            setCounts({
                tasks: tasks.length,
                records: records.length
            });
        } catch (err) {
            console.error('Error fetching counts:', err);
        }
    };

    useEffect(() => {
        fetchCounts();
        const interval = setInterval(fetchCounts, 30000);
        return () => clearInterval(interval);
    }, []);

    const handleLogout = () => {
        if (window.confirm('Are you sure you want to logout?')) {
            logout();
            navigate('/auth');
        }
    };

    return (
        <div className="housekeeping-layout">
            {/* Precision Service Sidebar */}
            <aside className="hk-sidebar-v2">
                <div className="sidebar-brand">
                    <div className="brand-dot" />
                    <span>Console v2.0</span>
                </div>

                <nav className="sidebar-nav">
                    <NavLink to="/housekeeping" end className={({ isActive }) => `nav-link-v2 ${isActive ? 'active' : ''}`}>
                        <div className="link-icon"><List size={18} /></div>
                        <span className="link-label">Live Console</span>
                        <div className="link-badge">{counts.tasks}</div>
                    </NavLink>

                    <NavLink to="/housekeeping/records" className={({ isActive }) => `nav-link-v2 ${isActive ? 'active' : ''}`}>
                        <div className="link-icon"><History size={18} /></div>
                        <span className="link-label">Operation Logs</span>
                        <div className="link-badge secondary">{counts.records || '32+'}</div>
                    </NavLink>
                </nav>

                <div className="sidebar-footer-v2">
                    <div className="operator-profile">
                        <div className="op-avatar">{user?.name ? user.name[0] : 'S'}</div>
                        <div className="op-details">
                            <span className="op-name">{user?.name || 'Operator'}</span>
                            <span className="op-status">Authorized</span>
                        </div>
                    </div>
                    <button className="op-logout" onClick={handleLogout}>
                        <LogOut size={16} />
                    </button>
                </div>
            </aside>

            <div className="hk-content-wrapper">
                <main className="hk-main-scroll">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default HousekeepingLayout;
