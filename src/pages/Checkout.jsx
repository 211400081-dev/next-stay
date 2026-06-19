import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CreditCard, Building, Lock } from 'lucide-react';
import { bookingsAPI, settingsAPI } from '../services/api';
import StripeContainer from '../components/StripeContainer';
import CheckoutForm from '../components/CheckoutForm';
import { formatToPKT } from '../utils/dateUtils';
import './Checkout.css';

const Checkout = () => {
    const { state } = useLocation();
    const { user } = useAuth();
    const navigate = useNavigate();
    const { room, bookingDetails } = state || {};

    const [paymentMethod, setPaymentMethod] = useState('hotel');
    const [status, setStatus] = useState('idle'); // idle, processing, success, error
    const [error, setError] = useState('');

    // Form data
    const [formData, setFormData] = useState({
        guestName: user?.name || '',
        guestPhone: '',
        guestIdNumber: '',
        arrivalTime: '',
        specialRequests: ''
    });

    const [settings, setSettings] = useState({
        taxRate: 16,
        enableStripe: true,
        enablePayPal: false,
        enableCash: true,
        currency: 'PKR',
        payAtHotelLimit: 5
    });

    React.useEffect(() => {
        const fetchSettings = async () => {
            try {
                const data = await settingsAPI.getSettings();
                if (data) setSettings(data);
            } catch (err) {
                console.error('Error fetching settings:', err);
            }
        };
        fetchSettings();
    }, []);

    if (!room || !bookingDetails) {
        return <div className="container section-padding">Invalid Booking Session</div>;
    }

    const serviceFee = 40;
    const subtotal = bookingDetails.totalPrice + serviceFee;
    const taxNumerator = settings.taxRate || 0;
    const taxAmount = (subtotal * taxNumerator) / 100;
    const grandTotal = subtotal + taxAmount;

    const handleConfirmBooking = async (e) => {
        if (e) e.preventDefault();
        setStatus('processing');
        setError('');

        try {
            // Phone Number Validation: must be exactly 11 digits
            const phoneRegex = /^\d{11}$/;
            if (!phoneRegex.test(formData.guestPhone)) {
                setError('Phone number must be exactly 11 digits (e.g., 03001234567)');
                setStatus('error');
                return;
            }

            // CNIC Validation: must be exactly 13 digits
            const cnicRegex = /^\d{13}$/;
            if (!cnicRegex.test(formData.guestIdNumber)) {
                setError('CNIC / ID Number must be exactly 13 digits');
                setStatus('error');
                return;
            }

            // Prepare booking data
            const bookingData = {
                userId: user._id,
                roomId: room._id,
                checkIn: bookingDetails.checkIn,
                checkOut: bookingDetails.checkOut,
                guests: bookingDetails.guests,
                totalPrice: grandTotal,
                paidAmount: paymentMethod === 'card' ? grandTotal : 0,
                paymentMethod: paymentMethod === 'card' ? 'online' : 'hotel',
                paymentStatus: paymentMethod === 'card' ? 'paid' : 'pending',
                guestName: formData.guestName,
                guestPhone: formData.guestPhone,
                guestIdNumber: formData.guestIdNumber,
                arrivalTime: formData.arrivalTime,
                specialRequests: formData.specialRequests
            };

            // Create booking
            const response = await bookingsAPI.createBooking(bookingData);

            setStatus('success');

            // Navigate to success page
            navigate('/booking-success', {
                state: {
                    bookingId: response.booking._id,
                    email: user?.email || 'guest@example.com',
                    phone: formData.guestPhone
                }
            });
        } catch (err) {
            console.error('Booking error:', err);
            setError(err.response?.data?.message || 'Failed to create booking. Please try again.');
            setStatus('error');
        }
    };

    const handleOnlinePaymentSuccess = (paymentIntent) => {
        console.log('Payment Succeeded:', paymentIntent);
        // Payment successful, now create the booking
        handleConfirmBooking();
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    return (
        <div className="checkout-page section-padding">
            <div className="container checkout-layout">
                {/* Left: Guest Details & Payment */}
                <div className="checkout-main">
                    <h2>Guest Details</h2>

                    {error && (
                        <div style={{
                            padding: '1rem',
                            marginBottom: '1rem',
                            background: '#fee2e2',
                            color: '#dc2626',
                            borderRadius: '0.5rem'
                        }}>
                            {error}
                        </div>
                    )}

                    <form className="guest-form" onSubmit={handleConfirmBooking}>
                        <div className="form-row">
                            <div className="form-group">
                                <label>Full Name</label>
                                <input
                                    type="text"
                                    name="guestName"
                                    value={formData.guestName}
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Phone Number</label>
                                <input
                                    type="tel"
                                    name="guestPhone"
                                    value={formData.guestPhone}
                                    onChange={handleInputChange}
                                    placeholder="+1 234 567 890"
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>CNIC / ID Number</label>
                                <input
                                    type="text"
                                    name="guestIdNumber"
                                    value={formData.guestIdNumber}
                                    onChange={handleInputChange}
                                    placeholder="e.g. 1234567890123"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Estimated Arrival Time</label>
                                <select
                                    name="arrivalTime"
                                    value={formData.arrivalTime}
                                    onChange={handleInputChange}
                                    required
                                    className="form-select"
                                    style={{ width: '100%', padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '0.5rem' }}
                                >
                                    <option value="">Select Time</option>
                                    <option value="12:00">12:00 PM</option>
                                    <option value="13:00">01:00 PM</option>
                                    <option value="14:00">02:00 PM (Standard)</option>
                                    <option value="15:00">03:00 PM</option>
                                    <option value="16:00">04:00 PM</option>
                                    <option value="17:00">05:00 PM</option>
                                    <option value="18:00">06:00 PM</option>
                                    <option value="late">Late Check-in</option>
                                </select>
                            </div>
                        </div>

                        <div className="form-group">
                            <label>Special Requests (Optional)</label>
                            <textarea
                                name="specialRequests"
                                value={formData.specialRequests}
                                onChange={handleInputChange}
                                placeholder="e.g. Dietary restrictions, extra pillows..."
                                rows="3"
                            ></textarea>
                        </div>

                        <h2>Payment Method</h2>
                        <div className="payment-options">
                            {settings.enableStripe && (
                                <label className={`payment-option ${paymentMethod === 'card' ? 'active' : ''}`}>
                                    <input
                                        type="radio"
                                        name="payment"
                                        value="card"
                                        checked={paymentMethod === 'card'}
                                        onChange={(e) => setPaymentMethod(e.target.value)}
                                    />
                                    <div className="payment-info">
                                        <div className="payment-title">
                                            <CreditCard size={20} />
                                            <span>Credit / Debit Card</span>
                                        </div>
                                        <p>Secure payment via Stripe</p>
                                    </div>
                                </label>
                            )}

                            {settings.enableCash && (
                                <label className={`payment-option ${paymentMethod === 'hotel' ? 'active' : ''}`}>
                                    <input
                                        type="radio"
                                        name="payment"
                                        value="hotel"
                                        checked={paymentMethod === 'hotel'}
                                        onChange={(e) => setPaymentMethod(e.target.value)}
                                    />
                                    <div className="payment-info">
                                        <div className="payment-title">
                                            <Building size={20} />
                                            <span>Pay at Hotel</span>
                                        </div>
                                        <p>Pay when you check-in</p>
                                        {paymentMethod === 'hotel' && (
                                            <div style={{
                                                marginTop: '0.75rem',
                                                padding: '0.75rem',
                                                background: '#fff7ed',
                                                border: '1px solid #ffedd5',
                                                borderRadius: '0.5rem',
                                                fontSize: '0.85rem',
                                                color: '#9a3412'
                                            }}>
                                                <strong>⚠️ Policy Notice:</strong> For Pay-at-Hotel, your booking is only held for {settings.payAtHotelLimit} hours. Please visit the hotel or pay within {settings.payAtHotelLimit} hours to avoid automatic cancellation.
                                            </div>
                                        )}
                                    </div>
                                </label>
                            )}
                        </div>

                        {paymentMethod === 'card' ? (
                            <StripeContainer>
                                <CheckoutForm
                                    amount={grandTotal}
                                    guestDetails={{
                                        guestName: formData.guestName,
                                        guestPhone: formData.guestPhone,
                                        guestIdNumber: formData.guestIdNumber,
                                        arrivalTime: formData.arrivalTime,
                                        specialRequests: formData.specialRequests,
                                        roomId: room._id
                                    }}
                                    onPaymentSuccess={handleOnlinePaymentSuccess}
                                    processing={status === 'processing'}
                                />
                            </StripeContainer>
                        ) : (
                            <button type="submit" className="btn btn-primary pay-btn" disabled={status === 'processing'}>
                                {status === 'processing' ? 'Processing...' : `Confirm Booking (PKR ${grandTotal.toFixed(2)})`}
                            </button>
                        )}
                        <p className="secure-text"><Lock size={14} /> Measurements are secure and encrypted</p>
                    </form>
                </div>

                {/* Right: Booking Summary */}
                <div className="checkout-sidebar">
                    <div className="summary-card">
                        <h3>Booking Summary</h3>
                        <div className="summary-room">
                            <img src={room.imageUrl} alt={room.name} />
                            <div>
                                <h4>{room.name}</h4>
                                <p>{room.type} Room</p>
                            </div>
                        </div>

                        <div className="summary-dates">
                            <div className="date-box">
                                <span>Check In</span>
                                <strong>{formatToPKT(bookingDetails.checkIn)}</strong>
                            </div>
                            <div className="date-box">
                                <span>Check Out</span>
                                <strong>{formatToPKT(bookingDetails.checkOut)}</strong>
                            </div>
                        </div>

                        <div className="summary-details">
                            <div className="summary-row">
                                <span>{bookingDetails.nights} Days/Nights</span>
                                <span>{settings.currency} {bookingDetails.totalPrice}</span>
                            </div>
                            <div className="summary-row">
                                <span>Service Fee</span>
                                <span>{settings.currency} {serviceFee}</span>
                            </div>
                            <div className="summary-row">
                                <span>Taxes ({settings.taxRate}% Rate)</span>
                                <span>{settings.currency} {taxAmount.toFixed(2)}</span>
                            </div>
                            <div className="summary-total">
                                <span>Total</span>
                                <span>{settings.currency} {grandTotal.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Checkout;
