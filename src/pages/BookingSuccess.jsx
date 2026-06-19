import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { CheckCircle, Mail, MessageSquare, Home, Download } from 'lucide-react';
import './Checkout.css'; // Reuse checkout styles for consistency

const BookingSuccess = () => {
    const navigate = useNavigate();
    const { state } = useLocation();
    const { bookingId, email, phone } = state || { bookingId: '12345', email: 'guest@example.com', phone: '+1234567890' };

    useEffect(() => {
        // Mock sending email/SMS
        console.log(`Sending confirmation email to ${email}`);
        console.log(`Sending confirmation SMS to ${phone}`);
    }, [email, phone]);

    return (
        <div className="section-padding" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
            <div className="container" style={{ maxWidth: '600px' }}>
                <div style={{ marginBottom: '2rem' }}>
                    <CheckCircle size={80} color="#16a34a" fill="#dcfce7" />
                </div>

                <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: '#1e293b' }}>Booking Confirmed!</h1>
                <p style={{ fontSize: '1.2rem', color: '#64748b', marginBottom: '2rem' }}>
                    Thank you for choosing NextStay. Your reservation has been successfully confirmed.
                </p>

                <div style={{ background: 'white', padding: '2rem', borderRadius: '1rem', border: '1px solid #e2e8f0', marginBottom: '2rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '1rem', color: '#2563eb', fontWeight: 'bold' }}>
                        <span>Booking Reference:</span>
                        <span style={{ fontSize: '1.2rem' }}>#{bookingId}</span>
                    </div>

                    <div style={{ display: 'grid', gap: '1rem', textAlign: 'left' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: '#f8fafc', borderRadius: '0.75rem' }}>
                            <Mail size={24} color="#64748b" />
                            <div>
                                <strong style={{ display: 'block', color: '#334155' }}>Confirmation Email Sent</strong>
                                <span style={{ fontSize: '0.9rem', color: '#64748b' }}>To {email}</span>
                            </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: '#f8fafc', borderRadius: '0.75rem' }}>
                            <MessageSquare size={24} color="#64748b" />
                            <div>
                                <strong style={{ display: 'block', color: '#334155' }}>SMS Notification Sent</strong>
                                <span style={{ fontSize: '0.9rem', color: '#64748b' }}>To {phone}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                    <button onClick={() => navigate('/')} className="btn" style={{ padding: '1rem 2rem', border: '1px solid #e2e8f0', background: 'white', borderRadius: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontWeight: 600 }}>
                        <Home size={20} /> Back to Home
                    </button>
                    <button className="btn btn-primary" style={{ padding: '1rem 2rem', borderRadius: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Download size={20} /> Download Receipt
                    </button>
                </div>
            </div>
        </div>
    );
};

export default BookingSuccess;
