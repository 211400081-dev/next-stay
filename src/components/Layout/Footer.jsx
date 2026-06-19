import React from 'react';
import { Facebook, Twitter, Instagram, Mail, Phone, MapPin } from 'lucide-react';
import './Footer.css';

const Footer = () => {
    return (
        <footer id="contact" className="footer">
            <div className="container footer-content">
                <div className="footer-section">
                    <h3>Next-Stay</h3>
                    <p>Experience luxury and comfort like never before. Book your perfect stay with us today.</p>
                </div>

                <div className="footer-section">
                    <h3>Contact Us</h3>
                    <div className="contact-item">
                        <Phone size={18} />
                        <span>+1 234 567 8900</span>
                    </div>
                    <div className="contact-item">
                        <Mail size={18} />
                        <span>hello@nextstay.com</span>
                    </div>
                    <div className="contact-item">
                        <MapPin size={18} />
                        <span>123 Luxury Ave, Paradise City</span>
                    </div>
                </div>

                <div className="footer-section">
                    <h3>Follow Us</h3>
                    <div className="social-links">
                        <a href="#" className="social-link"><Facebook /></a>
                        <a href="#" className="social-link"><Twitter /></a>
                        <a href="#" className="social-link"><Instagram /></a>
                    </div>
                </div>
            </div>

            <div className="footer-bottom">
                <p>&copy; {new Date().getFullYear()} Next-Stay. All rights reserved.</p>
            </div>
        </footer>
    );
};

export default Footer;
