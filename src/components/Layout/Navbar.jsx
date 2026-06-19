import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, Hotel, User, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
    const { user, logout } = useAuth();
    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
            <div className="container navbar-content">
                <Link to="/" className="logo">
                    <Hotel className="logo-icon" />
                    <span className="logo-text">Next-Stay</span>
                </Link>

                {/* Desktop Menu */}
                <div className="nav-links desktop-only">
                    <Link to="/" className="nav-link">Home</Link>
                    <a href="#featured-rooms" className="nav-link">Rooms</a>
                    <a href="#contact" className="nav-link">Contact</a>
                </div>

                <div className="nav-actions desktop-only">
                    {user ? (
                        <div className="user-menu">
                            <Link to="/dashboard" className="user-name-link">
                                <span className="user-name">Hi, {user.name}</span>
                            </Link>
                            <button onClick={logout} className="btn-icon" title="Logout">
                                <LogOut size={20} />
                            </button>
                        </div>
                    ) : (
                        <Link to="/auth" className="btn btn-primary">Login / Signup</Link>
                    )}
                </div>

                {/* Mobile Menu Button */}
                <button className="mobile-menu-btn" onClick={() => setIsOpen(!isOpen)}>
                    {isOpen ? <X /> : <Menu />}
                </button>
            </div>

            {/* Mobile Menu Overlay */}
            {isOpen && (
                <div className="mobile-menu">
                    <Link to="/" className="mobile-link" onClick={() => setIsOpen(false)}>Home</Link>
                    <a href="#featured-rooms" className="mobile-link" onClick={() => setIsOpen(false)}>Rooms</a>
                    <a href="#contact" className="mobile-link" onClick={() => setIsOpen(false)}>Contact</a>
                    {user ? (
                        <>
                            <Link to="/dashboard" className="mobile-link" onClick={() => setIsOpen(false)}>Hi, {user.name}</Link>
                            <button onClick={logout} className="btn btn-primary mobile-auth-btn">Logout</button>
                        </>
                    ) : (
                        <Link to="/auth" className="btn btn-primary mobile-auth-btn" onClick={() => setIsOpen(false)}>Login / Signup</Link>
                    )}
                </div>
            )}
        </nav>
    );
};

export default Navbar;
