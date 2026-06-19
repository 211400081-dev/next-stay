import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import { roomsAPI } from '../../services/api';
import './FeaturedRooms.css';

const FeaturedRooms = () => {
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchRooms = async () => {
            try {
                setLoading(true);
                const data = await roomsAPI.getAllRooms();
                setRooms(data);
                setError(null);
            } catch (err) {
                console.error('Error fetching rooms:', err);
                setError('Failed to load rooms. Please try again later.');
            } finally {
                setLoading(false);
            }
        };

        fetchRooms();
    }, []);

    if (loading) {
        return (
            <section className="section-padding featured-rooms">
                <div className="container">
                    <h2 className="section-title">Featured Rooms</h2>
                    <p className="section-subtitle">Loading rooms...</p>
                </div>
            </section>
        );
    }

    if (error) {
        return (
            <section className="section-padding featured-rooms">
                <div className="container">
                    <h2 className="section-title">Featured Rooms</h2>
                    <p className="section-subtitle" style={{ color: 'red' }}>{error}</p>
                </div>
            </section>
        );
    }


    return (
        <section className="section-padding featured-rooms">
            <div className="container">
                <h2 className="section-title">Featured Rooms</h2>
                <p className="section-subtitle">Choose from our hand-picked selection of premium rooms</p>

                <div className="rooms-grid">
                    {rooms.map(room => (
                        <div key={room._id} className="room-card">
                            <div className="room-image-container">
                                <img src={room.imageUrl} alt={room.name} className="room-image" />
                                <div className="room-price">PKR {room.price}<span>/ Day-Night</span></div>
                            </div>
                            <div className="room-info">
                                <div className="room-header">
                                    <h3 className="room-title">{room.name}</h3>
                                    <div className="room-rating">
                                        <Star size={16} fill="var(--accent)" stroke="var(--accent)" />
                                        <span>{room.rating}</span>
                                        <span style={{ fontSize: '0.8rem', color: '#64748b', marginLeft: '0.25rem' }}>({room.reviewCount || 0})</span>
                                    </div>
                                </div>
                                <p className="room-desc">{room.description}</p>
                                <Link to={`/rooms/${room._id}`} className="btn btn-primary room-btn">Book Now</Link>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default FeaturedRooms;
