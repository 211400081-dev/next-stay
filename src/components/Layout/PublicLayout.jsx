import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Navbar from './Navbar';
import Footer from './Footer';
import ChatBot from '../AI/ChatBot';

const PublicLayout = () => {
    const { user } = useAuth();

    // Redirect staff users to their respective dashboards
    // Only guests and non-logged-in users can access public routes
    if (user && ['admin', 'reception', 'housekeeping'].includes(user.role)) {
        switch (user.role) {
            case 'admin':
                return <Navigate to="/admin" replace />;
            case 'reception':
                return <Navigate to="/receptionist" replace />;
            case 'housekeeping':
                return <Navigate to="/housekeeping" replace />;
            default:
                break;
        }
    }

    return (
        <div className="app-container">
            <Navbar />
            <main>
                <Outlet />
            </main>
            <Footer />
            <ChatBot />
        </div>
    );
};

export default PublicLayout;
