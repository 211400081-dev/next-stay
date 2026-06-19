import React from 'react';
import SearchWidget from './SearchWidget';
import './Hero.css';

const Hero = () => {
    return (
        <section className="hero">
            <div className="hero-content">
                <h1 className="hero-title">Experience Luxury Beyond Expectations</h1>
                <p className="hero-subtitle">Discover a world of comfort, elegance, and unforgettable moments.</p>
                <SearchWidget />
            </div>
        </section>
    );
};

export default Hero;
