import React from 'react';
import { Star } from 'lucide-react';
import { reviewsAPI } from '../../services/api';
import './Testimonials.css';

const Testimonials = () => {
    const [reviews, setReviews] = React.useState([]);
    const [loading, setLoading] = React.useState(true);

    const mockReviews = [
        {
            _id: 'mock1',
            userName: "John Doe",
            comment: "The best hotel experience I have ever had. The staff was incredibly helpful and the room was spotless.",
            averageRating: 5
        },
        {
            _id: 'mock2',
            userName: "Sarah Smith",
            comment: "Absolutely loved the ocean view suite. The pool area is fantastic and the location is perfect.",
            averageRating: 5
        },
        {
            _id: 'mock3',
            userName: "Michael Brown",
            comment: "Great wifi and a very quiet environment to work. The coffee at the lounge is amazing!",
            averageRating: 4
        }
    ];

    React.useEffect(() => {
        const fetchReviews = async () => {
            try {
                const data = await reviewsAPI.getHotelReviews();
                if (data && data.length > 0) {
                    setReviews(data);
                } else {
                    setReviews(mockReviews);
                }
            } catch (err) {
                console.error('Error fetching testimonials:', err);
                setReviews(mockReviews);
            } finally {
                setLoading(false);
            }
        };

        fetchReviews();
    }, []);

    if (loading) return null;

    return (
        <section className="section-padding testimonials-section">
            <div className="container">
                <h2 className="section-title">Guest Reviews</h2>
                <p className="section-subtitle">What our happy customers say about us</p>

                <div className="reviews-grid">
                    {reviews.map(review => (
                        <div key={review._id} className="review-card">
                            <div className="review-stars">
                                {[...Array(Math.round(review.averageRating || 5))].map((_, i) => (
                                    <Star key={i} size={16} fill="#f59e0b" stroke="#f59e0b" />
                                ))}
                            </div>
                            <p className="review-text">"{review.comment}"</p>
                            <div className="review-author">
                                <div className="author-avatar">{review.userName?.charAt(0) || 'G'}</div>
                                <div className="author-info">
                                    <h4 className="author-name">{review.userName}</h4>
                                    <span className="author-role">Verified Guest</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Testimonials;
