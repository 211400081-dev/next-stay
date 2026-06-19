import React from 'react';
import { ShieldCheck, Clock, AlertCircle } from 'lucide-react';

const CancellationPolicy = ({ settings }) => {
    // Default values if settings are not provided
    const policy = {
        payAtHotelLimit: settings?.payAtHotelLimit || 5,
        refundTier1Hours: settings?.refundTier1Hours || 72,
        refundTier1Deduction: settings?.refundTier1Deduction || 30,
        refundTier2Hours: settings?.refundTier2Hours || 48,
        refundTier2Deduction: settings?.refundTier2Deduction || 50
    };

    return (
        <div className="cancellation-policy-card" style={{
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '0.75rem',
            padding: '1.25rem',
            marginTop: '1.5rem'
        }}>
            <h3 style={{
                fontSize: '1.1rem',
                fontWeight: '600',
                color: '#1e293b',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                marginBottom: '1rem'
            }}>
                <ShieldCheck size={20} color="#2563eb" />
                Booking Cancellation Policy
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {/* Method Comparison */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '1rem',
                    marginBottom: '0.5rem',
                    borderBottom: '1px solid #e2e8f0',
                    paddingBottom: '1rem'
                }}>
                    <div>
                        <p style={{ fontWeight: '700', fontSize: '0.85rem', color: '#1e293b', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Online Payment</p>
                        <ul style={{ margin: 0, padding: '0 0 0 1.25rem', fontSize: '0.8rem', color: '#64748b' }}>
                            <li>Eligibility for refunds</li>
                            <li>Secure payment via card</li>
                            <li>Instant confirmation</li>
                        </ul>
                    </div>
                    <div>
                        <p style={{ fontWeight: '700', fontSize: '0.85rem', color: '#1e293b', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Pay at Hotel</p>
                        <ul style={{ margin: 0, padding: '0 0 0 1.25rem', fontSize: '0.8rem', color: '#64748b' }}>
                            <li style={{ color: '#9a3412', fontWeight: 'bold' }}>{policy.payAtHotelLimit}-Hour Booking Hold</li>
                            <li>Settle bill on arrival</li>
                            <li>ID verification required</li>
                        </ul>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <div style={{ padding: '0.4rem', background: '#fef3c7', borderRadius: '50%', height: 'fit-content' }}>
                        <AlertCircle size={16} color="#d97706" />
                    </div>
                    <div>
                        <p style={{ fontWeight: '600', fontSize: '0.9rem', color: '#d97706', margin: '0' }}>Standard Deduction ({policy.refundTier1Deduction}%)</p>
                        <p style={{ fontSize: '0.85rem', color: '#64748b', margin: '0' }}>{policy.refundTier1Deduction}% deduction applies for cancellations made more than {policy.refundTier1Hours} hours before check-in.</p>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <div style={{ padding: '0.4rem', background: '#fdba74', borderRadius: '50%', height: 'fit-content' }}>
                        <AlertCircle size={16} color="#ea580c" />
                    </div>
                    <div>
                        <p style={{ fontWeight: '600', fontSize: '0.9rem', color: '#ea580c', margin: '0' }}>Late Deduction ({policy.refundTier2Deduction}%)</p>
                        <p style={{ fontSize: '0.85rem', color: '#64748b', margin: '0' }}>{policy.refundTier2Deduction}% deduction applies if cancelled between {policy.refundTier1Hours} and {policy.refundTier2Hours} hours before check-in.</p>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <div style={{ padding: '0.4rem', background: '#fee2e2', borderRadius: '50%', height: 'fit-content' }}>
                        <AlertCircle size={16} color="#dc2626" />
                    </div>
                    <div>
                        <p style={{ fontWeight: '600', fontSize: '0.9rem', color: '#dc2626', margin: '0' }}>No Refund / Auto-Cancellation</p>
                        <p style={{ fontSize: '0.85rem', color: '#64748b', margin: '0' }}>
                            • {'<'} {policy.refundTier2Hours}h: Full/Partial non-refundable status depends on time.<br />
                            • <strong>Pay-At-Hotel:</strong> Must pay at reception within {policy.payAtHotelLimit} hours of booking to avoid cancellation.
                        </p>
                    </div>
                </div>
            </div>

            <p style={{
                fontSize: '0.75rem',
                color: '#94a3b8',
                marginTop: '1.25rem',
                fontStyle: 'italic',
                borderTop: '1px solid #e2e8f0',
                paddingTop: '0.75rem'
            }}>
                * All times based on hotel local time. Pay-at-hotel requires check-in within {policy.payAtHotelLimit}h of the confirmed booking slot or payment at reception.
            </p>
        </div>
    );
};

export default CancellationPolicy;
