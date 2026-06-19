import React, { useState, useEffect } from 'react';
import { X, User, CreditCard, Calendar, Moon, Phone, Hash } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const WalkInModal = ({ isOpen, onClose, onConfirm, room, date }) => {
    const [error, setError] = useState('');
    const [nights, setNights] = useState(1);
    const [guestDetails, setGuestDetails] = useState({
        name: '',
        phone: '',
        idProof: '',
        amount: room ? room.price : 0
    });

    useEffect(() => {
        if (room) {
            setGuestDetails(prev => ({
                ...prev,
                amount: room.price * nights
            }));
        }
    }, [nights, room]);

    if (!isOpen) return null;

    const getCheckOutDate = () => {
        if (!date) return '';
        const checkIn = new Date(date);
        const checkOut = new Date(checkIn);
        checkOut.setDate(checkOut.getDate() + parseInt(nights || 1));
        return checkOut.toISOString().split('T')[0];
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');

        // Phone Validation (11 digits)
        const phoneRegex = /^\d{11}$/;
        if (!phoneRegex.test(guestDetails.phone)) {
            setError('Phone number must be exactly 11 digits (e.g., 03001234567)');
            return;
        }

        // CNIC/ID Validation (13 digits)
        const idRegex = /^\d{13}$/;
        if (!idRegex.test(guestDetails.idProof)) {
            setError('ID Proof (CNIC) must be exactly 13 digits (only digits allowed)');
            return;
        }

        onConfirm({
            ...guestDetails,
            room,
            date,
            nights: parseInt(nights),
            checkOut: getCheckOutDate()
        });
        onClose();
        setGuestDetails({ name: '', phone: '', idProof: '', amount: 0 });
        setNights(1);
        setError('');
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="modal-overlay-v2">
                    <motion.div
                        className="modal-content-v2"
                        initial={{ scale: 0.9, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.9, opacity: 0, y: 20 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                    >
                        <div className="modal-header-v2">
                            <h2>Walk-in Booking</h2>
                            <button className="modal-close-btn" onClick={onClose}>
                                <X size={20} />
                            </button>
                        </div>

                        <div className="modal-body-v2">
                            {error && (
                                <div style={{
                                    padding: '0.75rem',
                                    marginBottom: '1rem',
                                    background: '#fee2e2',
                                    color: '#dc2626',
                                    borderRadius: '0.5rem',
                                    fontSize: '0.85rem',
                                    fontWeight: '500',
                                    border: '1px solid #fecaca'
                                }}>
                                    {error}
                                </div>
                            )}
                            <div className="room-summary-v2">
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                    <span style={{ fontWeight: '800', color: '#1e293b' }}>Room {room?.name}</span>
                                    <span style={{ fontWeight: '700', color: '#6366f1' }}>PKR {room?.price}/night</span>
                                </div>
                                <div style={{ fontSize: '0.8rem', color: '#64748b', display: 'flex', gap: '1rem', fontWeight: '500' }}>
                                    <span>Check-in: <strong>{date}</strong></span>
                                    <span style={{ marginLeft: 'auto' }}>Check-out: <strong style={{ color: '#6366f1' }}>{getCheckOutDate()}</strong></span>
                                </div>
                            </div>

                            <form onSubmit={handleSubmit}>
                                <div className="form-row-v2">
                                    <div className="form-group-v2">
                                        <label><User size={14} /> Guest Name</label>
                                        <input
                                            type="text"
                                            className="form-input-v2"
                                            required
                                            placeholder="Full Name"
                                            value={guestDetails.name}
                                            onChange={(e) => setGuestDetails({ ...guestDetails, name: e.target.value })}
                                        />
                                    </div>
                                    <div className="form-group-v2">
                                        <label><Phone size={14} /> Phone</label>
                                        <input
                                            type="tel"
                                            className="form-input-v2"
                                            required
                                            placeholder="Mobile Number"
                                            value={guestDetails.phone}
                                            onChange={(e) => setGuestDetails({ ...guestDetails, phone: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div className="form-group-v2">
                                    <label><Hash size={14} /> ID Proof (CNIC/Passport)</label>
                                    <input
                                        type="text"
                                        className="form-input-v2"
                                        required
                                        placeholder="ID Number"
                                        value={guestDetails.idProof}
                                        onChange={(e) => setGuestDetails({ ...guestDetails, idProof: e.target.value })}
                                    />
                                </div>

                                <div className="form-row-v2">
                                    <div className="form-group-v2">
                                        <label><Moon size={14} /> Stay Days</label>
                                        <input
                                            type="number"
                                            className="form-input-v2"
                                            required
                                            min="1"
                                            max="30"
                                            value={nights}
                                            onChange={(e) => setNights(e.target.value)}
                                        />
                                    </div>
                                    <div className="form-group-v2">
                                        <label><CreditCard size={14} /> Total PKR</label>
                                        <input
                                            type="number"
                                            className="form-input-v2"
                                            required
                                            value={guestDetails.amount}
                                            onChange={(e) => setGuestDetails({ ...guestDetails, amount: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    type="submit"
                                    className="btn-confirm-v2"
                                >
                                    Confirm Booking
                                </motion.button>

                                <button
                                    type="button"
                                    onClick={() => { onConfirm({ room, date, type: 'dirty' }); onClose(); }}
                                    className="btn-dirty-v2"
                                >
                                    Mark for Cleaning
                                </button>
                            </form>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default WalkInModal;
