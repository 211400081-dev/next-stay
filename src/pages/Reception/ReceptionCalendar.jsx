import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, RefreshCw, Home, Clock, LogIn, RefreshCcw, Wrench, Plus, CheckCircle, Navigation } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { roomsAPI, bookingsAPI, checkoutAPI } from '../../services/api';
import WalkInModal from '../../components/Reception/WalkInModal';
import { getKarachiNow, getKarachiTodayISO, formatToPKT } from '../../utils/dateUtils';
import './ReceptionCalendar.css';

const ReceptionCalendar = () => {
    // Generate next 7 days
    const getNextDays = (startDate, daysToAdd) => {
        const ary = [];
        for (let i = 0; i < daysToAdd; i++) {
            let currentDate = new Date(startDate);
            currentDate.setDate(startDate.getDate() + i);
            ary.push(currentDate.toISOString().slice(0, 10)); // YYYY-MM-DD
        }
        return ary;
    };

    const [currentDate, setCurrentDate] = useState(getKarachiNow());
    const dates = getNextDays(currentDate, 7);

    const [rooms, setRooms] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [floorFilter, setFloorFilter] = useState('All');
    const [modalData, setModalData] = useState({ isOpen: false, room: null, date: null });

    // Fetch rooms and bookings
    const fetchData = async () => {
        try {
            setLoading(true);
            setError('');

            const [roomsData, bookingsData] = await Promise.all([
                roomsAPI.getAllRooms(),
                bookingsAPI.getAllBookings()
            ]);

            setRooms(roomsData);
            setBookings(bookingsData);
        } catch (err) {
            console.error('Error fetching data:', err);
            setError('Failed to load calendar data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 30000);
        return () => clearInterval(interval);
    }, []);

    const filteredRooms = floorFilter === 'All'
        ? rooms
        : rooms.filter(room => room.floor === parseInt(floorFilter));

    const isUpcomingBooking = (checkInDate) => {
        const today = getKarachiNow();
        today.setHours(0, 0, 0, 0);
        const checkIn = new Date(checkInDate);
        checkIn.setHours(0, 0, 0, 0);
        const diffDays = Math.ceil((checkIn - today) / (1000 * 60 * 60 * 24));
        return diffDays >= 14;
    };

    const getRoomStatus = (room, date) => {
        if (room.status && ['Dirty', 'In Progress', 'Maintenance'].includes(room.status)) {
            return { status: room.status, reason: room.maintenanceIssue || 'Room needs cleaning' };
        }

        const booking = bookings.find(b => {
            if (!b.room || b.status === 'cancelled' || b.status === 'pending') return false;
            const checkIn = new Date(b.checkIn).toISOString().slice(0, 10);
            const checkOut = new Date(b.checkOut).toISOString().slice(0, 10);
            return b.room._id === room._id && date >= checkIn && date < checkOut;
        });

        if (booking) {
            const checkOutDate = new Date(booking.checkOut).toISOString().slice(0, 10);
            const isCheckoutDay = date === checkOutDate || new Date(date) >= new Date(checkOutDate);
            const isToday = date === getKarachiTodayISO();
            const isOccupied = isToday && room.status === 'Occupied';

            return {
                status: isOccupied ? 'Occupied' : 'Booked',
                guest: booking.guestName,
                bookingId: booking._id,
                isUpcoming: isUpcomingBooking(booking.checkIn),
                isCheckoutDay: isCheckoutDay,
                booking
            };
        }
        return null;
    };

    const handleBookingConfirm = async (details) => {
        try {
            if (details.type === 'dirty') {
                // Room status is handled in WalkInModal by calling direct API usually
                // but let's ensure we refresh
                await fetchData();
                return;
            }

            const checkIn = details.date;
            const checkOut = details.checkOut;

            const conflict = bookings.find(b => {
                if (!b.room || b.room._id !== details.room._id) return false;
                if (b.status === 'cancelled') return false;
                const existingCheckIn = new Date(b.checkIn).toISOString().split('T')[0];
                const existingCheckOut = new Date(b.checkOut).toISOString().split('T')[0];
                return existingCheckIn < checkOut && existingCheckOut > checkIn;
            });

            if (conflict) {
                alert(`Conflict: ${conflict.guestName} (${new Date(conflict.checkIn).toLocaleDateString()} - ${new Date(conflict.checkOut).toLocaleDateString()})`);
                return;
            }

            const bookingData = {
                roomId: details.room._id,
                checkIn: details.date,
                checkOut: details.checkOut,
                guests: 1,
                totalPrice: details.amount,
                guestName: details.name,
                guestPhone: details.phone,
                guestIdNumber: details.idProof || '',
                paymentMethod: 'hotel',
                status: 'confirmed'
            };

            await bookingsAPI.createBooking(bookingData);
            await fetchData();
        } catch (err) {
            console.error('Booking error:', err);
            alert('Failed to create booking');
        }
    };

    const handleCellClick = async (room, date) => {
        const status = getRoomStatus(room, date);
        if (status && ['Dirty', 'In Progress', 'Maintenance'].includes(status.status)) {
            alert(`Room Status: ${status.status}\n${status.reason}`);
            return;
        }

        if (status && status.status === 'Booked') {
            if (status.isCheckoutDay) {
                if (window.confirm(`Check out ${status.guest}?`)) {
                    try {
                        await checkoutAPI.checkoutBooking(status.bookingId);
                        fetchData();
                    } catch (err) {
                        alert('Checkout failed');
                    }
                }
            } else {
                alert(`Room booked by ${status.guest}`);
            }
            return;
        }

        setModalData({ isOpen: true, room, date });
    };

    const getStatusClass = (room, date) => {
        const status = getRoomStatus(room, date);
        if (!status) return 'cell-v2-available';
        switch (status.status) {
            case 'Booked': return 'cell-v2-booked';
            case 'Occupied': return 'cell-v2-occupied';
            case 'Dirty': return 'cell-v2-dirty';
            case 'In Progress': return 'cell-v2-progress';
            case 'Maintenance': return 'cell-v2-maintenance';
            default: return '';
        }
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.05 } }
    };

    const itemVariants = {
        hidden: { y: 10, opacity: 0 },
        visible: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 300, damping: 24 } }
    };

    return (
        <div className="calendar-container">
            <motion.div
                className="calendar-header-section"
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
            >
                <div className="calendar-title-group">
                    <h1>Room Matrix</h1>
                    <p>Live availability and walk-in management</p>
                </div>
                <div className="calendar-controls-bar">
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={fetchData}
                        className="btn-refresh"
                        style={{ border: 'none', background: 'white', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.25rem', borderRadius: '14px', fontWeight: '700', cursor: 'pointer', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}
                    >
                        <RefreshCw size={18} className={loading ? 'spin' : ''} />
                        Refresh
                    </motion.button>
                    <select className="floor-select-modern" onChange={(e) => setFloorFilter(e.target.value)}>
                        <option value="All">All Floors</option>
                        <option value="1">Floor 1</option>
                        <option value="2">Floor 2</option>
                        <option value="3">Floor 3</option>
                    </select>
                </div>
            </motion.div>

            <AnimatePresence mode="wait">
                {loading ? (
                    <motion.div
                        key="loading"
                        className="loading-container"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '400px' }}
                    >
                        <RefreshCw size={32} className="spin" />
                        <p style={{ marginTop: '1rem', fontWeight: '600', color: '#64748b' }}>Updating matrix...</p>
                    </motion.div>
                ) : (
                    <motion.div
                        key="matrix"
                        variants={containerVariants}
                        initial="hidden"
                        animate="visible"
                    >
                        <motion.div className="calendar-legend-premium" variants={itemVariants}>
                            {[
                                { label: 'Available', type: 'available' },
                                { label: 'Booked', type: 'booked' },
                                { label: 'Occupied', type: 'occupied' },
                                { label: 'Dirty', type: 'dirty' },
                                { label: 'Cleaning', type: 'progress' },
                                { label: 'Maintenance', type: 'maintenance' }
                            ].map(at => (
                                <div key={at.type} className="legend-item-v2">
                                    <span className={`legend-swatch ${at.type}`}></span>
                                    {at.label}
                                </div>
                            ))}
                        </motion.div>

                        <motion.div className="matrix-wrapper-v2" variants={itemVariants}>
                            <table className="matrix-table-v2">
                                <thead>
                                    <tr>
                                        <th className="sticky-col-v2">ROOM</th>
                                        {dates.map(date => (
                                            <th key={date}>{formatToPKT(date)}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredRooms.map(room => (
                                        <tr key={room._id}>
                                            <td className="sticky-col-v2">
                                                <div className="room-sidebar-v2">
                                                    <span className="room-name-v2">{room.name}</span>
                                                    <span className="room-type-v2">{room.type}</span>
                                                </div>
                                            </td>
                                            {dates.map(date => {
                                                const status = getRoomStatus(room, date);
                                                return (
                                                    <td key={date}>
                                                        <motion.div
                                                            className={`matrix-cell-premium ${getStatusClass(room, date)} ${status?.status === 'Maintenance' ? 'pulse-yellow' : ''}`}
                                                            onClick={() => handleCellClick(room, date)}
                                                            whileHover={{ y: -2 }}
                                                            whileTap={{ scale: 0.98 }}
                                                        >
                                                            {status ? (
                                                                <>
                                                                    <span className="status-label-v2">
                                                                        {status.status === 'Booked' && (status.isCheckoutDay ? '🔑 Checkout' : '📅 Booked')}
                                                                        {status.status === 'Occupied' && '🏨 Occupied'}
                                                                        {status.status === 'Dirty' && '🧹 Dirty'}
                                                                        {status.status === 'In Progress' && '🧽 Clean'}
                                                                        {status.status === 'Maintenance' && '🔧 Maint'}
                                                                    </span>
                                                                    <div style={{ display: 'flex', gap: '4px' }}>
                                                                        {status.isUpcoming && <span className="upcoming-pill">2w+</span>}
                                                                        {status.isCheckoutDay && <span className="checkout-pill">Out</span>}
                                                                    </div>
                                                                </>
                                                            ) : (
                                                                <Plus size={20} className="plus-indicator" />
                                                            )}
                                                        </motion.div>
                                                    </td>
                                                );
                                            })}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            <WalkInModal
                isOpen={modalData.isOpen}
                onClose={() => setModalData({ ...modalData, isOpen: false })}
                onConfirm={handleBookingConfirm}
                room={modalData.room}
                date={modalData.date}
            />
        </div>
    );
};

export default ReceptionCalendar;
