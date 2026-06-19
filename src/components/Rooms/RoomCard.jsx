import React from 'react';
import { Star, Wifi, Wind, Waves, Car, Coffee, Dumbbell } from 'lucide-react';
import './RoomCard.css';

const AmenityIcon = ({ name }) => {
    switch (name) {
        case 'wifi': return <Wifi size={14} />;
        case 'ac': return <Wind size={14} />;
        case 'pool': return <Waves size={14} />;
        case 'parking': return <Car size={14} />;
        case 'breakfast': return <Coffee size={14} />;
        case 'gym': return <Dumbbell size={14} />;
        default: return null;
    }
};

import { Link } from 'react-router-dom';

const RoomCard = ({ room }) => {
    // Helper to ensure HD quality for Unsplash images
    const getHighResUrl = (url) => {
        if (!url) return '';
        if (url.includes('unsplash.com') && !url.includes('w=')) {
            const separator = url.includes('?') ? '&' : '?';
            return `${url}${separator}auto=format&fit=crop&q=80&w=1000`; // Slightly smaller than hero but still HD
        }
        return url;
    };

    return (
        <div className="room-card-horizontal">
            <div className="card-image-wrapper">
                <img src={getHighResUrl(room.imageUrl)} alt={room.name} className="card-image" />
                {Math.random() > 0.5 && (
                    <div className="urgency-badge">
                        ⚡ Only 2 rooms left!
                    </div>
                )}
            </div>

            <div className="card-content">
                <div className="card-header-row">
                    <div className="card-title-group">
                        <h3 className="card-title">{room.name}</h3>
                        <div className="card-rating">
                            <Star size={16} fill="var(--accent)" stroke="var(--accent)" />
                            <span>{room.rating || '0.0'}</span>
                            <span className="review-count">({room.reviewCount || 0} reviews)</span>
                        </div>
                    </div>
                </div>

                <p className="card-desc">{room.description || "Experience comfort and style in our carefully curated room."}</p>

                <div className="card-amenities">
                    {room.amenities && room.amenities.length > 0 ? (
                        room.amenities.map(a => (
                            <span key={a} className="amenity-item-circle" title={a}>
                                <AmenityIcon name={a} />
                            </span>
                        ))
                    ) : (
                        <span className="no-amenities">Standard Amenities Included</span>
                    )}
                </div>

                <div className="card-footer-row">
                    <div className="card-price-wrapper">
                        <span className="price-symbol">PKR</span>
                        <span className="price-amount">{room.price}</span>
                        <span className="price-period">/ Day-Night</span>
                    </div>
                    <Link to={`/rooms/${room._id}`} className="btn btn-primary view-btn">View Details</Link>
                </div>
            </div>
        </div>
    );
};

export default RoomCard;
