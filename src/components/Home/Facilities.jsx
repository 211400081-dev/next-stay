import React from 'react';
import { Wifi, Waves, Dumbbell, Clock, Coffee, Car } from 'lucide-react';
import './Facilities.css';

const Facilities = () => {
    const facilities = [
        { icon: <Wifi />, title: "Free Wifi", desc: "High-speed internet in all rooms" },
        { icon: <Waves />, title: "Swimming Pool", desc: "Outdoor infinity pool" },
        { icon: <Dumbbell />, title: "Fitness Center", desc: "Modern equipment gym" },
        { icon: <Clock />, title: "24/7 Support", desc: "Round the clock service" },
        { icon: <Coffee />, title: "Breakfast", desc: "Complementary buffet" },
        { icon: <Car />, title: "Parking", desc: "Secure valet parking" },
    ];

    return (
        <section className="section-padding facilities-section">
            <div className="container">
                <h2 className="section-title">Our Facilities</h2>
                <p className="section-subtitle">We provide world-class amenities for your comfort</p>

                <div className="facilities-grid">
                    {facilities.map((item, index) => (
                        <div key={index} className="facility-card">
                            <div className="facility-icon">
                                {item.icon}
                            </div>
                            <h3 className="facility-title">{item.title}</h3>
                            <p className="facility-desc">{item.desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Facilities;
