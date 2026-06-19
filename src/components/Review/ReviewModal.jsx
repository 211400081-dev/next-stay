import React, { useState } from 'react';
import { Star, X } from 'lucide-react';
import { reviewsAPI } from '../../services/api';
import './ReviewModal.css';

const ReviewModal = ({ booking, onClose, onSuccess }) => {
    const [ratings, setRatings] = useState({
        cleanliness: 5,
        comfort: 5,
        staff: 5,
        facilities: 5,
        value: 5
    });
    const [comment, setComment] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const criteria = [
        { key: 'cleanliness', label: 'Cleanliness (Room)' },
        { key: 'comfort', label: 'Comfort (Room)' },
        { key: 'staff', label: 'Staff Behavior (Hotel)' },
        { key: 'facilities', label: 'Facilities (Hotel)' },
        { key: 'value', label: 'Value for Money' }
    ];

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await reviewsAPI.submitReview({
                userId: booking.user._id || booking.user,
                roomId: booking.room._id || booking.room,
                bookingId: booking.id || booking._id,
                ratings,
                comment
            });
            onSuccess();
            onClose();
        } catch (err) {
            console.error('Error submitting review:', err);
            setError(err.response?.data?.message || 'Failed to submit review');
        } finally {
            setLoading(false);
        }
    };

    const handleStarClick = (key, value) => {
        setRatings(prev => ({ ...prev, [key]: value }));
    };

    return (
        <div className="modal-overlay">
            <div className="review-modal">
                <div className="modal-header">
                    <h3>Rate Your Stay</h3>
                    <button onClick={onClose} className="close-btn"><X size={20} /></button>
                </div>

                <div className="modal-body">
                    <div className="room-info-brief">
                        <img src={booking.roomImage} alt={booking.roomName} />
                        <div>
                            <h4>{booking.roomName}</h4>
                            <p>Stay ended: {booking.checkOut}</p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="ratings-grid">
                            {criteria.map(({ key, label }) => (
                                <div key={key} className="rating-item">
                                    <label>{label}</label>
                                    <div className="stars">
                                        {[1, 2, 3, 4, 5].map(star => (
                                            <Star
                                                key={star}
                                                size={24}
                                                fill={star <= ratings[key] ? "var(--accent)" : "transparent"}
                                                stroke={star <= ratings[key] ? "var(--accent)" : "#cbd5e1"}
                                                onClick={() => handleStarClick(key, star)}
                                                className="star-icon"
                                            />
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="form-group">
                            <label>Share your experience</label>
                            <textarea
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                placeholder="What did you like or dislike? Your feedback helps us improve."
                                required
                                rows={4}
                            />
                        </div>

                        {error && <div className="error-message">{error}</div>}

                        <div className="modal-actions">
                            <button type="button" onClick={onClose} className="btn-secondary" disabled={loading}>
                                Cancel
                            </button>
                            <button type="submit" className="btn-primary" disabled={loading}>
                                {loading ? 'Submitting...' : 'Submit Review'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default ReviewModal;
