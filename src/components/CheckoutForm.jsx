import React, { useState } from 'react';
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { Lock } from 'lucide-react';

const CheckoutForm = ({ amount, onPaymentSuccess, processing, guestDetails }) => {
    const stripe = useStripe();
    const elements = useElements();
    const [error, setError] = useState(null);
    const [isProcessing, setIsProcessing] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!stripe || !elements) {
            return;
        }

        setIsProcessing(true);
        setError(null);

        // Validation for guest details
        if (!guestDetails.guestName || !guestDetails.guestPhone || !guestDetails.guestIdNumber) {
            setError('Please fill in your name, phone number, and CNIC/ID in the form above.');
            setIsProcessing(false);
            return;
        }

        const phoneRegex = /^\d{11}$/;
        if (!phoneRegex.test(guestDetails.guestPhone)) {
            setError('Phone number must be exactly 11 digits (e.g., 03001234567)');
            setIsProcessing(false);
            return;
        }

        const cnicRegex = /^\d{13}$/;
        if (!cnicRegex.test(guestDetails.guestIdNumber)) {
            setError('CNIC / ID Number must be exactly 13 digits (only digits allowed)');
            setIsProcessing(false);
            return;
        }

        try {
            // 1. Create PaymentIntent on the server
            const response = await fetch('http://localhost:5000/api/payments/create-payment-intent', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    amount: amount,
                    currency: 'pkr',
                    bookingDetails: guestDetails
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to create payment intent');
            }

            // 2. Confirm the payment on the client
            const result = await stripe.confirmCardPayment(data.clientSecret, {
                payment_method: {
                    card: elements.getElement(CardElement),
                    billing_details: {
                        name: guestDetails.guestName,
                        phone: guestDetails.guestPhone,
                    },
                },
            });

            if (result.error) {
                setError(result.error.message);
                setIsProcessing(false);
            } else {
                if (result.paymentIntent.status === 'succeeded') {
                    onPaymentSuccess(result.paymentIntent);
                }
            }
        } catch (err) {
            setError(err.message);
            setIsProcessing(false);
        }
    };

    const cardElementOptions = {
        style: {
            base: {
                fontSize: '16px',
                color: '#1e293b',
                '::placeholder': {
                    color: '#94a3b8',
                },
            },
            invalid: {
                color: '#ef4444',
            },
        },
        hidePostalCode: true,
    };

    return (
        <div className="stripe-form-container">
            <div style={{
                padding: '1rem',
                border: '1px solid #e2e8f0',
                borderRadius: '0.5rem',
                background: '#f8fafc',
                marginBottom: '1rem'
            }}>
                <CardElement options={cardElementOptions} />
            </div>

            {error && (
                <div style={{ color: '#ef4444', marginBottom: '1rem', fontSize: '0.875rem' }}>
                    {error}
                </div>
            )}

            <button
                type="button"
                onClick={handleSubmit}
                className="btn btn-primary pay-btn"
                disabled={!stripe || isProcessing || processing}
                style={{ width: '100%' }}
            >
                {isProcessing || processing ? 'Processing...' : `Pay & Confirm Booking (PKR ${amount.toFixed(2)})`}
            </button>
            <p className="secure-text" style={{ textAlign: 'center', marginTop: '0.5rem', fontSize: '0.75rem', color: '#64748b' }}>
                <Lock size={12} style={{ marginRight: '4px' }} /> Payments are secure and encrypted by Stripe
            </p>
        </div>
    );
};

export default CheckoutForm;
