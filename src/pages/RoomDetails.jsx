import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Star, Wifi, Wind, Waves, Car, Coffee, Dumbbell, MapPin, CheckCircle, Users, Maximize, User, Clock, MessageSquare } from 'lucide-react';
import { roomsAPI, settingsAPI, reviewsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getKarachiTodayISO } from '../utils/dateUtils';
import CancellationPolicy from '../components/Booking/CancellationPolicy';
import './RoomDetails.css';

const AmenityIcon = ({ name }) => {
    switch (name) {
        case 'wifi': return <Wifi size={20} />;
        case 'ac': return <Wind size={20} />;
        case 'pool': return <Waves size={20} />;
        case 'parking': return <Car size={20} />;
        case 'breakfast': return <Coffee size={20} />;
        case 'gym': return <Dumbbell size={20} />;
        default: return <CheckCircle size={20} />;
    }
};

const RoomDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [room, setRoom] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeImage, setActiveImage] = useState('');
    const [checkIn, setCheckIn] = useState('');
    const [checkOut, setCheckOut] = useState('');
    const [guests, setGuests] = useState(1);
    const [totalPrice, setTotalPrice] = useState(0);
    const [nights, setNights] = useState(0);
    const [settings, setSettings] = useState({
        checkInTime: '14:00',
        checkOutTime: '11:00',
        payAtHotelLimit: 5,
        currency: 'PKR'
    });
    const [reviews, setReviews] = useState([]);
    const [visibleCount, setVisibleCount] = useState(5);
    const [sortBy, setSortBy] = useState('latest');
    const [reviewStats, setReviewStats] = useState(null);

    // Helper to ensure HD quality for Unsplash images
    const getHighResUrl = (url) => {
        if (!url) return '';
        if (url.includes('unsplash.com') && !url.includes('w=')) {
            const separator = url.includes('?') ? '&' : '?';
            return `${url}${separator}auto=format&fit=crop&q=80&w=2070`;
        }
        return url;
    };

    useEffect(() => {
        const fetchRoom = async () => {
            try {
                setLoading(true);
                const data = await roomsAPI.getRoomById(id);
                setRoom(data);
                setActiveImage(getHighResUrl(data.imageUrl));
            } catch (err) {
                console.error('Error fetching room:', err);
            } finally {
                setLoading(false);
            }
        };

        const fetchSettings = async () => {
            try {
                const data = await settingsAPI.getSettings();
                if (data) setSettings(data);
            } catch (err) {
                console.error('Error fetching settings:', err);
            }
        };

        const fetchReviews = async () => {
            try {
                const data = await reviewsAPI.getRoomReviews(id);
                setReviews(data);

                if (data.length > 0) {
                    const stats = {
                        cleanliness: 0,
                        comfort: 0,
                        staff: 0,
                        facilities: 0,
                        value: 0
                    };
                    data.forEach(rev => {
                        stats.cleanliness += rev.ratings.cleanliness;
                        stats.comfort += rev.ratings.comfort;
                        stats.staff += rev.ratings.staff;
                        stats.facilities += rev.ratings.facilities;
                        stats.value += rev.ratings.value;
                    });

                    Object.keys(stats).forEach(key => {
                        stats[key] = (stats[key] / data.length).toFixed(1);
                    });
                    setReviewStats(stats);
                }
            } catch (err) {
                console.error('Error fetching reviews:', err);
            }
        };

        fetchRoom();
        fetchSettings();
        fetchReviews();
        window.scrollTo(0, 0);
    }, [id]);

    const sortedReviews = [...reviews].sort((a, b) => {
        if (sortBy === 'latest') return new Date(b.createdAt) - new Date(a.createdAt);
        if (sortBy === 'highest') return b.averageRating - a.averageRating;
        if (sortBy === 'lowest') return a.averageRating - b.averageRating;
        return 0;
    });

    useEffect(() => {
        if (checkIn && checkOut && room) {
            const start = new Date(checkIn);
            const end = new Date(checkOut);
            const diffTime = Math.abs(end - start);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            if (diffDays > 0) {
                setNights(diffDays);
                setTotalPrice(diffDays * room.price);
            } else {
                setNights(0);
                setTotalPrice(0);
            }
        }
    }, [checkIn, checkOut, room]);

    if (loading) {
        return <div className="container section-padding">Loading room details...</div>;
    }

    if (!room) {
        return <div className="container section-padding">Room not found</div>;
    }

    const handleReserve = (e) => {
        e.preventDefault();
        if (!user) {
            alert("Please login to book a room");
            navigate('/auth');
            return;
        }
        if (nights === 0) {
            alert("Please select valid dates");
            return;
        }

        // Navigate to Checkout with booking state
        navigate('/checkout', {
            state: {
                room,
                bookingDetails: { checkIn, checkOut, nights, guests, totalPrice }
            }
        });
    };

    return (
        <div className="room-details-page">
            {/* Gallery Section */}
            <div className="room-hero" style={{ backgroundImage: `url(${activeImage})` }}>
                <div className="room-hero-overlay">
                    <div className="container">
                        <h1 className="room-hero-title">{room.name}</h1>
                        <div className="room-hero-rating">
                            <Star fill="var(--accent)" stroke="var(--accent)" size={24} />
                            <span style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--white)' }}>{room.rating || '5.0'}</span>
                            <span style={{ opacity: 0.9, color: 'var(--white)' }}>({reviews.length} reviews)</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container section-padding room-content-layout">
                <div className="room-main-info">
                    {/* Info Grid */}
                    <div className="info-grid">
                        <div className="info-card">
                            <Maximize size={24} className="text-primary" />
                            <div>
                                <h4>Type</h4>
                                <p className="capitalize">{room.type}</p>
                            </div>
                        </div>
                        <div className="info-card">
                            <Users size={24} className="text-primary" />
                            <div>
                                <h4>Capacity</h4>
                                <p>{room.capacity || 2} Guests</p>
                            </div>
                        </div>
                        <div className="info-card">
                            <Clock size={24} className="text-primary" />
                            <div>
                                <h4>Policies</h4>
                                <p>In: {settings.checkInTime} | Out: {settings.checkOutTime}</p>
                            </div>
                        </div>
                    </div>

                    <div className="info-section">
                        <h2>Description</h2>
                        <p>{room.description}</p>
                    </div>

                    <div className="info-divider"></div>

                    <div className="info-section">
                        <h2>Amenities</h2>
                        <div className="amenities-grid">
                            {room.amenities && room.amenities.length > 0 ? (
                                room.amenities.map(amenity => (
                                    <div key={amenity} className="amenity-item">
                                        <AmenityIcon name={amenity} />
                                        <span className="capitalize">{amenity}</span>
                                    </div>
                                ))
                            ) : (
                                <p>No amenities listed</p>
                            )}
                        </div>
                    </div>

                    <div className="info-divider"></div>

                    <div className="info-section">
                        <CancellationPolicy settings={settings} />
                    </div>

                    <div className="info-divider"></div>

                    {/* Reviews Section */}
                    <div className="info-section reviews-section" id="reviews">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
                            <div>
                                <h2>Guest Reviews</h2>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <div className="sort-controls">
                                    <select
                                        value={sortBy}
                                        onChange={(e) => setSortBy(e.target.value)}
                                        style={{ padding: '0.4rem 0.8rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0', fontSize: '0.9rem', outline: 'none' }}
                                    >
                                        <option value="latest">Latest First</option>
                                        <option value="highest">Highest Rating</option>
                                        <option value="lowest">Lowest Rating</option>
                                    </select>
                                </div>
                                <div className="overall-rating-badge">
                                    <Star fill="var(--accent)" stroke="var(--accent)" size={20} />
                                    <span>{room.rating.toFixed(1)}</span>
                                    <small>({reviews.length} reviews)</small>
                                </div>
                            </div>
                        </div>

                        {reviewStats && (
                            <div className="ratings-breakdown">
                                <div className="breakdown-item">
                                    <label>Cleanliness</label>
                                    <div className="progress-bar">
                                        <div className="progress" style={{ width: `${(reviewStats.cleanliness / 5) * 100}%` }}></div>
                                    </div>
                                    <span>{reviewStats.cleanliness}</span>
                                </div>
                                <div className="breakdown-item">
                                    <label>Comfort</label>
                                    <div className="progress-bar">
                                        <div className="progress" style={{ width: `${(reviewStats.comfort / 5) * 100}%` }}></div>
                                    </div>
                                    <span>{reviewStats.comfort}</span>
                                </div>
                                <div className="breakdown-item">
                                    <label>Staff</label>
                                    <div className="progress-bar">
                                        <div className="progress" style={{ width: `${(reviewStats.staff / 5) * 100}%` }}></div>
                                    </div>
                                    <span>{reviewStats.staff}</span>
                                </div>
                                <div className="breakdown-item">
                                    <label>Facilities</label>
                                    <div className="progress-bar">
                                        <div className="progress" style={{ width: `${(reviewStats.facilities / 5) * 100}%` }}></div>
                                    </div>
                                    <span>{reviewStats.facilities}</span>
                                </div>
                                <div className="breakdown-item">
                                    <label>Value</label>
                                    <div className="progress-bar">
                                        <div className="progress" style={{ width: `${(reviewStats.value / 5) * 100}%` }}></div>
                                    </div>
                                    <span>{reviewStats.value}</span>
                                </div>
                            </div>
                        )}

                        <div className="reviews-list">
                            {sortedReviews.length > 0 ? (
                                <>
                                    {sortedReviews.slice(0, visibleCount).map(review => (
                                        <div key={review._id} className="review-card">
                                            <div className="review-user">
                                                <div className="user-avatar">
                                                    {review.user?.avatar ? (
                                                        <img src={review.user.avatar} alt={review.userName} />
                                                    ) : (
                                                        <div className="avatar-placeholder">{review.userName.charAt(0)}</div>
                                                    )}
                                                </div>
                                                <div className="user-meta">
                                                    <h4>{review.userName}</h4>
                                                    <span>{new Date(review.createdAt).toLocaleDateString()}</span>
                                                </div>
                                                <div className="review-rating">
                                                    <Star fill="var(--accent)" stroke="var(--accent)" size={16} />
                                                    <span>{review.averageRating.toFixed(1)}</span>
                                                </div>
                                            </div>
                                            <p className="review-comment">{review.comment}</p>
                                        </div>
                                    ))}

                                    {reviews.length > visibleCount && (
                                        <button
                                            className="btn btn-outline show-more-reviews"
                                            onClick={() => setVisibleCount(prev => prev + 5)}
                                            style={{ width: '100%', marginTop: '1rem', padding: '0.8rem', borderRadius: '0.5rem', fontWeight: '600' }}
                                        >
                                            View More Reviews ({reviews.length - visibleCount} remaining)
                                        </button>
                                    )}
                                </>
                            ) : (
                                <div className="empty-reviews">
                                    <MessageSquare size={48} color="#e2e8f0" />
                                    <p>No reviews yet for this room.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>


                <div className="booking-sidebar-wrapper">
                    <div className="booking-card">
                        <div className="booking-header">
                            <span className="price">{settings.currency} {room.price}</span>
                            <span className="per-night">/ Day-Night</span>
                        </div>

                        <form onSubmit={handleReserve} className="booking-form">
                            <div className="date-inputs">
                                <div className="date-field">
                                    <label>Check In</label>
                                    <input
                                        type="date"
                                        value={checkIn}
                                        min={getKarachiTodayISO()}
                                        onChange={(e) => setCheckIn(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="date-field">
                                    <label>Check Out</label>
                                    <input
                                        type="date"
                                        value={checkOut}
                                        min={checkIn || getKarachiTodayISO()}
                                        onChange={(e) => setCheckOut(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="guest-field">
                                <label>Guests</label>
                                <input
                                    type="number"
                                    min="1"
                                    max={room.capacity || 2}
                                    value={guests}
                                    onChange={(e) => {
                                        const val = parseInt(e.target.value);
                                        setGuests(isNaN(val) ? '' : val);
                                    }}
                                />
                            </div>

                            {nights > 0 && (
                                <div className="price-breakdown">
                                    <div className="price-row">
                                        <span>{settings.currency} {room.price} x {nights} Days/Nights</span>
                                        <span>{settings.currency} {totalPrice}</span>
                                    </div>
                                    <div className="price-row">
                                        <span>Service fee</span>
                                        <span>{settings.currency} 40</span>
                                    </div>
                                    <div className="price-total-row">
                                        <span>Total</span>
                                        <span>{settings.currency} {totalPrice + 40}</span>
                                    </div>
                                </div>
                            )}

                            {/* Real-time Booking Updates */}
                            <div className="booking-updates" style={{
                                marginTop: '1.5rem',
                                padding: '1rem',
                                background: '#f8fafc',
                                border: '1px dashed #cbd5e1',
                                borderRadius: '0.5rem',
                                fontSize: '0.85rem'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: '#0f172a' }}>
                                    <Clock size={16} color="#3b82f6" />
                                    <strong>Real-time Status:</strong>
                                    <span style={{ color: '#10b981', fontWeight: '600' }}>Available now</span>
                                </div>
                                <div style={{ color: '#64748b', lineHeight: '1.4' }}>
                                    <p style={{ margin: '0 0 0.5rem 0' }}>• High demand: Frequently booked in last 24h</p>
                                    <p style={{ margin: 0, color: '#9a3412', fontWeight: '500' }}>
                                        • ⚠️ <strong>Pay-at-Hotel Policy:</strong> Unpaid bookings are only held for <strong>{settings.payAtHotelLimit} hours</strong> after confirmation.
                                    </p>
                                </div>
                            </div>

                            <button type="submit" className="btn btn-primary reserve-btn">
                                Reserve Now
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RoomDetails;
