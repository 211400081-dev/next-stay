import React from 'react';
import { Calendar, MapPin, Download, XCircle, CheckCircle, Clock, Star } from 'lucide-react';
import { Link } from 'react-router-dom';

const BookingCard = ({ booking, isHistory, onCancel, onDownloadInvoice, onLeaveReview }) => {
    const getStatusColor = (status) => {
        switch (status) {
            case 'confirmed': return 'text-green-600 bg-green-50 border-green-200';
            case 'pending': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
            case 'cancelled': return 'text-red-600 bg-red-50 border-red-200';
            default: return 'text-gray-600 bg-gray-50 border-gray-200';
        }
    };

    const statusStyles = {
        confirmed: { color: '#16a34a', bg: '#dcfce7', border: '#bbf7d0' },
        pending: { color: '#ca8a04', bg: '#fef9c3', border: '#fde047' },
        cancelled: { color: '#dc2626', bg: '#fee2e2', border: '#fecaca' },
        completed: { color: '#4b5563', bg: '#f3f4f6', border: '#e5e7eb' }
    };

    const style = statusStyles[booking.status] || statusStyles.completed;

    return (
        <div className="booking-card-item">
            <div className="booking-image-wrapper">
                <img src={booking.roomImage} alt={booking.roomName} className="booking-image" />
                <div className="booking-status-badge" style={{
                    color: style.color,
                    backgroundColor: style.bg,
                    borderColor: style.border
                }}>
                    {booking.status === 'confirmed' && <CheckCircle size={14} />}
                    {booking.status === 'pending' && <Clock size={14} />}
                    {booking.status === 'cancelled' && <XCircle size={14} />}
                    <span className="capitalize">{booking.status}</span>
                </div>
            </div>

            <div className="booking-details">
                <div className="booking-header-row">
                    <div>
                        <h4>{booking.roomName}</h4>
                        <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                            Booking Ref: #{booking.id.slice(-8).toUpperCase()}
                        </span>
                    </div>
                    <span className="booking-price">PKR {booking.totalAmount}</span>
                </div>

                <div className="booking-info-row">
                    <div className="booking-info-item">
                        <Calendar size={16} />
                        <span>{booking.checkIn} - {booking.checkOut}</span>
                    </div>
                </div>

                <div className="booking-actions">
                    {!isHistory && booking.status !== 'cancelled' ? (
                        <>
                            <button
                                className="btn-outline-danger btn-sm"
                                onClick={() => onCancel(booking.id)}
                            >
                                <XCircle size={16} />
                                Cancel Booking
                            </button>
                            <button
                                className="btn-outline-primary btn-sm"
                                onClick={() => onDownloadInvoice(booking)}
                            >
                                <Download size={16} /> Invoice
                            </button>
                        </>
                    ) : (
                        <button
                            className="btn-outline-primary btn-sm"
                            onClick={() => onDownloadInvoice(booking)}
                        >
                            <Download size={16} /> Invoice
                        </button>
                    )}

                    {booking.status === 'completed' && !booking.isReviewed && (
                        <button
                            className="btn-primary btn-sm"
                            style={{ backgroundColor: 'var(--accent)', borderColor: 'var(--accent)', color: 'white' }}
                            onClick={() => onLeaveReview && onLeaveReview(booking)}
                        >
                            <Star size={16} fill="white" /> Leave Review
                        </button>
                    )}
                </div>
            </div>
        </div>

    );
};

export default BookingCard;
