import React, { useEffect } from 'react';
import Hero from '../components/Home/Hero';
import FeaturedRooms from '../components/Home/FeaturedRooms';
import Facilities from '../components/Home/Facilities';
import Testimonials from '../components/Home/Testimonials';

const LandingPage = () => {
    // Scroll to top on mount
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <div className="landing-page">
            <Hero />
            <div id="featured-rooms">
                <FeaturedRooms />
            </div>
            <Facilities />
            <Testimonials />

            {/* Value Props & Footer Preview */}
            <div className="container section-padding border-top">
                <div className="trust-badges-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem', textAlign: 'center', marginBottom: '3rem' }}>
                    <div className="trust-item">
                        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🛡️</div>
                        <h3>Secure Payment</h3>
                        <p className="text-muted">100% Secure Transaction</p>
                    </div>
                    <div className="trust-item">
                        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🎧</div>
                        <h3>24/7 Support</h3>
                        <p className="text-muted">Always here for you</p>
                    </div>
                    <div className="trust-item">
                        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🏨</div>
                        <h3>Best Price Guarantee</h3>
                        <p className="text-muted">Book directly with us</p>
                    </div>
                </div>

                <div className="footer-preview text-center text-muted">
                    <p style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center', marginBottom: '1rem' }}>
                        <a href="#" onClick={(e) => e.preventDefault()} style={{ textDecoration: 'none', color: 'inherit' }}>Cancellation Policy</a>
                        <span>•</span>
                        <a href="#" onClick={(e) => e.preventDefault()} style={{ textDecoration: 'none', color: 'inherit' }}>Check-in Info</a>
                        <span>•</span>
                        <a href="#" onClick={(e) => e.preventDefault()} style={{ textDecoration: 'none', color: 'inherit' }}>Terms of Service</a>
                    </p>
                    <p>© 2025 NextStay Hotels. All rights reserved.</p>
                </div>
            </div>
        </div>
    );
};

export default LandingPage;
