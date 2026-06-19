import React, { useState } from 'react';
import { Calendar, Download, TrendingUp, Users, DollarSign, RefreshCw, BarChart3, PieChart, FileText, Info, ArrowRight } from 'lucide-react';
import { bookingsAPI } from '../../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { toKarachiDateISO, formatToPKT } from '../../utils/dateUtils';

const AdminReports = () => {
    const [dateRange, setDateRange] = useState({
        startDate: '',
        endDate: ''
    });
    const [reportType, setReportType] = useState('Income');
    const [reportData, setReportData] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleGenerate = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            // Fetch all bookings
            const allBookings = await bookingsAPI.getAllBookings();

            // Filter bookings by date range (Karachi Time)
            const filteredBookings = allBookings.filter(booking => {
                const bookingDatePKT = toKarachiDateISO(booking.createdAt);
                return bookingDatePKT >= dateRange.startDate && bookingDatePKT <= dateRange.endDate;
            });

            if (reportType === 'Income') {
                // Calculate income statistics
                const totalIncome = filteredBookings.reduce((sum, booking) => {
                    // Only count confirmed or completed bookings
                    if (booking.status === 'confirmed' || booking.status === 'completed') {
                        return sum + (booking.totalPrice || 0);
                    }
                    return sum;
                }, 0);

                const totalBookings = filteredBookings.length;
                const confirmedBookings = filteredBookings.filter(b =>
                    b.status === 'confirmed' || b.status === 'completed'
                ).length;
                const averageBookingValue = confirmedBookings > 0 ? totalIncome / confirmedBookings : 0;

                // Calculate by payment method
                const payAtHotel = filteredBookings.filter(b => b.paymentMethod === 'hotel').length;
                const cardPayments = filteredBookings.filter(b => b.paymentMethod === 'card').length;

                setReportData({
                    type: 'Income',
                    totalAmount: totalIncome,
                    bookings: totalBookings,
                    confirmedBookings: confirmedBookings,
                    average: averageBookingValue,
                    payAtHotel: payAtHotel,
                    cardPayments: cardPayments,
                    period: `${dateRange.startDate} to ${dateRange.endDate}`
                });
            } else {
                // Calculate occupancy statistics
                const totalGuests = filteredBookings.reduce((sum, booking) => {
                    return sum + (booking.guests || 0);
                }, 0);

                // Get unique rooms booked
                const uniqueRooms = new Set(filteredBookings.map(b => b.room?._id).filter(Boolean));
                const roomsBooked = uniqueRooms.size;

                // Find most popular room
                const roomCounts = {};
                filteredBookings.forEach(booking => {
                    const roomName = booking.room?.name;
                    if (roomName) {
                        roomCounts[roomName] = (roomCounts[roomName] || 0) + 1;
                    }
                });

                const mostPopular = Object.keys(roomCounts).reduce((a, b) =>
                    roomCounts[a] > roomCounts[b] ? a : b,
                    'N/A'
                );

                setReportData({
                    type: 'Occupancy',
                    totalGuests: totalGuests,
                    roomsBooked: roomsBooked,
                    mostPopular: mostPopular,
                    totalBookings: filteredBookings.length,
                    period: `${dateRange.startDate} to ${dateRange.endDate}`
                });
            }
        } catch (err) {
            console.error('Error generating report:', err);
            setError('Failed to generate report. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const downloadReport = (format) => {
        if (!reportData) return;

        if (format === 'CSV') {
            // Generate CSV
            let csvContent = '';

            if (reportData.type === 'Income') {
                csvContent = `Income Report\n`;
                csvContent += `Period,${reportData.period}\n\n`;
                csvContent += `Metric,Value\n`;
                csvContent += `Total Income,PKR ${reportData.totalAmount.toFixed(2)}\n`;
                csvContent += `Total Bookings,${reportData.bookings}\n`;
                csvContent += `Confirmed Bookings,${reportData.confirmedBookings}\n`;
                csvContent += `Average Booking Value,PKR ${reportData.average.toFixed(2)}\n`;
                csvContent += `Pay at Hotel,${reportData.payAtHotel}\n`;
                csvContent += `Card Payments,${reportData.cardPayments}\n`;
            } else {
                csvContent = `Occupancy Report\n`;
                csvContent += `Period,${reportData.period}\n\n`;
                csvContent += `Metric,Value\n`;
                csvContent += `Total Guests,${reportData.totalGuests}\n`;
                csvContent += `Rooms Booked,${reportData.roomsBooked}\n`;
                csvContent += `Total Bookings,${reportData.totalBookings}\n`;
                csvContent += `Most Popular Room,${reportData.mostPopular}\n`;
            }

            const blob = new Blob([csvContent], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${reportData.type}-Report-${new Date().toISOString().split('T')[0]}.csv`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
        }
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: { y: 0, opacity: 1 }
    };

    return (
        <motion.div
            className="admin-page-container"
            initial="hidden"
            animate="visible"
            variants={containerVariants}
        >
            <motion.div className="dashboard-header" variants={itemVariants} style={{ maxWidth: '1000px', margin: '0 auto 2.5rem' }}>
                <div className="dashboard-header-info">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <BarChart3 size={28} color="#6366f1" />
                        <h1>Reports & Analytics</h1>
                    </div>
                    <p>Drive growth with data-driven insights and financial audits</p>
                </div>
            </motion.div>

            {error && (
                <motion.div className="error-alert" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} style={{ maxWidth: '1000px', margin: '0 auto 1.5rem' }}>
                    <Info size={18} />
                    <span>{error}</span>
                    <button onClick={() => setError('')} className="text-btn">Dismiss</button>
                </motion.div>
            )}

            <motion.div className="report-config-section" variants={itemVariants} style={{ maxWidth: '1000px', margin: '0 auto 2rem' }}>
                <form onSubmit={handleGenerate} className="report-form">
                    <div className="form-group">
                        <label>From Date</label>
                        <input
                            type="date"
                            required
                            value={dateRange.startDate}
                            onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
                        />
                    </div>

                    <div className="form-group">
                        <label>To Date</label>
                        <input
                            type="date"
                            required
                            value={dateRange.endDate}
                            onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
                        />
                    </div>

                    <div className="form-group">
                        <label>Report Type</label>
                        <select
                            value={reportType}
                            onChange={(e) => setReportType(e.target.value)}
                        >
                            <option value="Income">Income Report</option>
                            <option value="Occupancy">Occupancy Report</option>
                        </select>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ height: '42px', padding: '0 2rem', fontWeight: '700' }}
                        disabled={isLoading}
                    >
                        {isLoading ? <RefreshCw size={18} className="spin" /> : <TrendingUp size={18} />}
                        {isLoading ? 'Processing...' : 'Generate Data'}
                    </button>
                </form>
            </motion.div>

            <AnimatePresence mode="wait">
                {reportData && (
                    <motion.div
                        key={`${reportData.type}-${reportData.period}`}
                        className="report-result-section"
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -30 }}
                        transition={{ duration: 0.4, ease: "easeOut" }}
                        style={{ maxWidth: '1000px', margin: '0 auto 3rem' }}
                    >
                        <div className="report-result-header">
                            <div>
                                <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#1e293b' }}>
                                    {reportData.type === 'Income' ? 'Financial Performance' : 'Occupancy & Traction'}
                                </h2>
                                <div className="report-period-badge" style={{ marginTop: '0.5rem' }}>
                                    <Calendar size={14} />
                                    {formatToPKT(dateRange.startDate)} <ArrowRight size={12} /> {formatToPKT(dateRange.endDate)}
                                </div>
                            </div>
                            <button
                                className="refresh-btn download-btn"
                                onClick={() => downloadReport('CSV')}
                                style={{ background: '#f8fafc' }}
                            >
                                <Download size={18} /> Export CSV
                            </button>
                        </div>

                        <div className="stats-container">
                            {reportData.type === 'Income' ? (
                                <>
                                    <motion.div className="metric-card" whileHover={{ y: -5 }}>
                                        <div className="metric-icon-box earnings">
                                            <TrendingUp size={24} />
                                        </div>
                                        <div className="metric-label">Total Revenue</div>
                                        <div className="metric-value">PKR {reportData.totalAmount.toLocaleString()}</div>
                                        <div className="metric-subtext">Gross verified income</div>
                                    </motion.div>

                                    <motion.div className="metric-card" whileHover={{ y: -5 }}>
                                        <div className="metric-icon-box bookings">
                                            <FileText size={24} />
                                        </div>
                                        <div className="metric-label">Success Rate</div>
                                        <div className="metric-value">{((reportData.confirmedBookings / reportData.bookings) * 100 || 0).toFixed(1)}%</div>
                                        <div className="metric-subtext">{reportData.confirmedBookings} of {reportData.bookings} confirmed</div>
                                    </motion.div>

                                    <motion.div className="metric-card" whileHover={{ y: -5 }}>
                                        <div className="metric-icon-box occupancy">
                                            <DollarSign size={24} />
                                        </div>
                                        <div className="metric-label">Average Ticket</div>
                                        <div className="metric-value">PKR {reportData.average.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
                                        <div className="metric-subtext">Per confirmed booking</div>
                                    </motion.div>

                                    <motion.div className="metric-card" whileHover={{ y: -5 }}>
                                        <div className="metric-icon-box guests">
                                            <PieChart size={24} />
                                        </div>
                                        <div className="metric-label">Online vs Cash</div>
                                        <div className="metric-value">{reportData.cardPayments} : {reportData.payAtHotel}</div>
                                        <div className="metric-subtext">Transaction split</div>
                                    </motion.div>
                                </>
                            ) : (
                                <>
                                    <motion.div className="metric-card" whileHover={{ y: -5 }}>
                                        <div className="metric-icon-box guests">
                                            <Users size={24} />
                                        </div>
                                        <div className="metric-label">Footfall</div>
                                        <div className="metric-value">{reportData.totalGuests} Guests</div>
                                        <div className="metric-subtext">Total hosted in period</div>
                                    </motion.div>

                                    <motion.div className="metric-card" whileHover={{ y: -5 }}>
                                        <div className="metric-icon-box bookings">
                                            <Calendar size={24} />
                                        </div>
                                        <div className="metric-label">Utilization</div>
                                        <div className="metric-value">{reportData.roomsBooked} Rooms</div>
                                        <div className="metric-subtext">Unique inventory units used</div>
                                    </motion.div>

                                    <motion.div className="metric-card" whileHover={{ y: -5 }}>
                                        <div className="metric-icon-box occupancy">
                                            <BarChart3 size={24} />
                                        </div>
                                        <div className="metric-label">Top Performer</div>
                                        <div className="metric-value" style={{ fontSize: '1.25rem' }}>{reportData.mostPopular}</div>
                                        <div className="metric-subtext">Highest demand inventory</div>
                                    </motion.div>

                                    <motion.div className="metric-card" whileHover={{ y: -5 }}>
                                        <div className="metric-icon-box earnings">
                                            <FileText size={24} />
                                        </div>
                                        <div className="metric-label">Velocity</div>
                                        <div className="metric-value">{reportData.totalBookings} Entries</div>
                                        <div className="metric-subtext">Total generated bookings</div>
                                    </motion.div>
                                </>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {!reportData && !isLoading && (
                <motion.div
                    className="empty-state"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.6 }}
                    style={{ textAlign: 'center', padding: '6rem 2rem', border: '2px dashed #e2e8f0', borderRadius: '1.5rem', marginTop: '2rem' }}
                >
                    <BarChart3 size={64} style={{ margin: '0 auto 1.5rem', color: '#64748b' }} />
                    <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#475569' }}>No report generated</h3>
                    <p style={{ color: '#94a3b8', maxWidth: '300px', margin: '0.5rem auto' }}>Select a date range and report type above to view business analytics.</p>
                </motion.div>
            )}
        </motion.div>
    );
};

export default AdminReports;
