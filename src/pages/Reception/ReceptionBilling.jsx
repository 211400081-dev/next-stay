import React, { useState, useEffect } from 'react';
import { Printer, CreditCard, Plus, Trash2, Search, ArrowLeft, Mail, Percent, RefreshCw, User, Home, Calendar, DollarSign, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { bookingsAPI } from '../../services/api';
import './ReceptionBilling.css';

const ReceptionBilling = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [invoice, setInvoice] = useState(null);
    const [newService, setNewService] = useState({ name: '', cost: '' });
    const [discount, setDiscount] = useState(0);
    const [paymentMethod, setPaymentMethod] = useState('Cash');

    const fetchBookings = async () => {
        try {
            setLoading(true);
            setError('');
            const data = await bookingsAPI.getAllBookings();
            const activeBookings = data.filter(b => b.status === 'confirmed' || b.status === 'completed');
            setBookings(activeBookings);
        } catch (err) {
            console.error('Error fetching bookings:', err);
            setError('Failed to load bookings');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    const calculateDays = (checkIn, checkOut) => {
        const start = new Date(checkIn);
        const end = new Date(checkOut);
        const diffDays = Math.max(1, Math.ceil(Math.abs(end - start) / (1000 * 60 * 60 * 24)));
        return diffDays;
    };

    const roomTotal = invoice ? (invoice.totalPrice || 0) : 0;
    const servicesTotal = invoice ? (invoice.extraServices?.reduce((sum, item) => sum + item.cost, 0) || 0) : 0;
    const subTotal = roomTotal + servicesTotal;
    const tax = subTotal * 0.10;
    const discountAmount = (subTotal * discount) / 100;
    const grandTotal = subTotal + tax - discountAmount;
    const paidAmount = invoice ? (invoice.paidAmount || 0) : 0;
    const balanceDue = Math.max(0, grandTotal - paidAmount);

    const handleSearch = (e, targetValue = null) => {
        if (e) e.preventDefault();
        const query = targetValue || searchTerm;
        if (!query) return;

        const found = bookings.find(b =>
            b.room?.name === query ||
            b.guestName.toLowerCase().includes(query.toLowerCase()) ||
            b._id.toLowerCase().includes(query.toLowerCase())
        );

        if (found) {
            const days = calculateDays(found.checkIn, found.checkOut);
            setInvoice({
                ...found,
                days: days,
                extraServices: found.extraServices || []
            });
            setSearchTerm('');
        } else {
            alert('Booking not found!');
        }
    };

    const handleQuickSelect = (booking) => {
        handleSearch(null, booking.room?.name || booking._id);
    };

    const handleClearInvoice = () => {
        setInvoice(null);
        setDiscount(0);
        setNewService({ name: '', cost: '' });
    };

    const handleAddService = (e) => {
        e.preventDefault();
        if (!newService.name || !newService.cost) return;

        const newItem = {
            id: Date.now(),
            name: newService.name,
            cost: parseFloat(newService.cost)
        };

        setInvoice({
            ...invoice,
            extraServices: [...invoice.extraServices, newItem]
        });
        setNewService({ name: '', cost: '' });
    };

    const handleDeleteService = (id) => {
        setInvoice({
            ...invoice,
            extraServices: invoice.extraServices.filter(item => item.id !== id)
        });
    };

    const handlePrint = () => window.print();

    const handleMarkPaid = async () => {
        const amountToPay = balanceDue;
        if (amountToPay <= 0) return;

        if (window.confirm(`Confirm payment of PKR ${amountToPay.toLocaleString()}?`)) {
            try {
                const newTotalPaid = paidAmount + amountToPay;
                await bookingsAPI.updateBookingStatus(invoice._id, 'completed', {
                    paymentMethod,
                    paidAmount: newTotalPaid,
                    discount,
                    extraServices: invoice.extraServices
                });

                setInvoice({
                    ...invoice,
                    status: 'completed',
                    paymentStatus: 'paid',
                    paidAmount: newTotalPaid
                });
                alert(`Success! Final payment of PKR ${amountToPay.toLocaleString()} recorded.`);
                await fetchBookings();
            } catch (err) {
                alert('Payment update failed');
            }
        }
    };

    const containerVariants = {
        hidden: { opacity: 0, y: 10 },
        visible: { opacity: 1, y: 0, transition: { staggerChildren: 0.1 } }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 10 },
        visible: { opacity: 1, y: 0 }
    };

    return (
        <div className="billing-container">
            <motion.div
                className="billing-header-v2"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    {invoice && (
                        <motion.button
                            onClick={handleClearInvoice}
                            className="btn-back-v2"
                            whileHover={{ x: -5 }}
                            style={{ margin: 0, background: '#fff', padding: '0.75rem', borderRadius: '14px', border: '1px solid #e2e8f0', boxShadow: 'var(--rb-shadow)' }}
                        >
                            <ArrowLeft size={20} />
                        </motion.button>
                    )}
                    <div>
                        <h1>Billing & Invoice</h1>
                        <p style={{ color: '#64748b', fontWeight: 500 }}>Generate and manage guest receipts</p>
                    </div>
                </div>
                {!invoice && (
                    <motion.button
                        whileHover={{ rotate: 180 }}
                        transition={{ duration: 0.5 }}
                        onClick={fetchBookings}
                        className="btn-refresh"
                        style={{ background: 'white', border: '1px solid #e2e8f0', padding: '0.75rem', borderRadius: '14px', cursor: 'pointer', display: 'flex' }}
                    >
                        <RefreshCw size={20} className={loading ? 'spin' : ''} />
                    </motion.button>
                )}
            </motion.div>

            <AnimatePresence mode="wait">
                {!invoice ? (
                    <motion.div
                        key="search"
                        className="folio-station-v2"
                        initial="hidden"
                        animate="visible"
                        exit="hidden"
                        variants={containerVariants}
                    >
                        <div className="folio-stats-grid">
                            <motion.div className="folio-stat-card" variants={itemVariants}>
                                <div className="stat-icon-v2 in-house"><User size={20} /></div>
                                <div className="stat-data">
                                    <h3>{bookings.length}</h3>
                                    <p>Active Records</p>
                                </div>
                            </motion.div>
                            <motion.div className="folio-stat-card" variants={itemVariants}>
                                <div className="stat-icon-v2 pending"><CreditCard size={20} /></div>
                                <div className="stat-data">
                                    <h3>{bookings.filter(b => b.paymentStatus !== 'paid').length}</h3>
                                    <p>Due Payments</p>
                                </div>
                            </motion.div>
                            <motion.div className="folio-stat-card" variants={itemVariants}>
                                <div className="stat-icon-v2 revenue"><DollarSign size={20} /></div>
                                <div className="stat-data">
                                    <h3>PKR {bookings.reduce((sum, b) => sum + (b.paidAmount || 0), 0).toLocaleString()}</h3>
                                    <p>Total Collected</p>
                                </div>
                            </motion.div>
                        </div>

                        <div className="folio-search-wrapper">
                            <form onSubmit={(e) => handleSearch(e)} className="search-bar-modern">
                                <Search size={22} className="search-icon" />
                                <input
                                    type="text"
                                    placeholder="Search by room, guest name, or ID..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    autoFocus
                                />
                                {searchTerm && (
                                    <button type="button" className="clear-search" onClick={() => setSearchTerm('')}>
                                        <X size={16} />
                                    </button>
                                )}
                            </form>
                        </div>

                        <div className="folio-list-section">
                            <div className="list-meta">
                                <h3>In-House Guest Folios</h3>
                                <span>{bookings.length} records found</span>
                            </div>

                            {loading ? (
                                <div className="folio-loading-state">
                                    <RefreshCw size={40} className="spin" />
                                    <p>Syncing active records...</p>
                                </div>
                            ) : (
                                <div className="folio-table-container">
                                    <table className="folio-table">
                                        <thead>
                                            <tr>
                                                <th>Room</th>
                                                <th>Guest Details</th>
                                                <th>Stay Interval</th>
                                                <th className="text-right">Balance Due</th>
                                                <th>Status</th>
                                                <th className="text-center">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <AnimatePresence mode="popLayout">
                                                {bookings
                                                    .filter(b => {
                                                        const search = searchTerm.toLowerCase();
                                                        return (
                                                            String(b.room?.name || '').toLowerCase().includes(search) ||
                                                            String(b.guestName || '').toLowerCase().includes(search) ||
                                                            String(b._id || '').toLowerCase().includes(search)
                                                        );
                                                    })
                                                    .map((b) => (
                                                        <motion.tr
                                                            key={b._id}
                                                            variants={itemVariants}
                                                            initial="hidden"
                                                            animate="visible"
                                                            exit="hidden"
                                                            layout
                                                            onClick={() => handleQuickSelect(b)}
                                                            className="folio-row"
                                                        >
                                                            <td><span className="room-pill-v2">{b.room?.name || '??'}</span></td>
                                                            <td>
                                                                <div className="guest-info-small">
                                                                    <strong>{b.guestName}</strong>
                                                                    <p>#{b._id.slice(-6).toUpperCase()}</p>
                                                                </div>
                                                            </td>
                                                            <td className="stay-dates-small">
                                                                {new Date(b.checkIn).toLocaleDateString()} - {new Date(b.checkOut).toLocaleDateString()}
                                                            </td>
                                                            <td className="text-right font-bold text-slate-800">
                                                                PKR {(Math.max(0, (b.totalPrice || 0) - (b.paidAmount || 0))).toLocaleString()}
                                                            </td>
                                                            <td>
                                                                <span className={`status-tag ${b.paymentStatus === 'paid' ? 'paid' : 'due'}`}>
                                                                    {b.paymentStatus === 'paid' ? 'Settled' : 'Payment Due'}
                                                                </span>
                                                            </td>
                                                            <td className="text-center">
                                                                <button className="btn-select-folio">
                                                                    Open Folio <ArrowLeft size={14} style={{ transform: 'rotate(180deg)' }} />
                                                                </button>
                                                            </td>
                                                        </motion.tr>
                                                    ))}
                                            </AnimatePresence>
                                        </tbody>
                                    </table>
                                    {bookings.length === 0 && !loading && (
                                        <div className="no-folios-error">
                                            <p>No active bookings found in the system.</p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </motion.div>
                ) : (
                    <motion.div
                        key="invoice"
                        className="billing-grid-v2"
                        initial="hidden"
                        animate="visible"
                        exit="hidden"
                        variants={containerVariants}
                    >
                        <div className="side-panel-v2">
                            <motion.div className="panel-card-v2" variants={itemVariants}>
                                <h3><Plus size={18} /> Add Services</h3>
                                <form onSubmit={handleAddService} className="service-form-v2">
                                    <input
                                        type="text"
                                        className="form-input-minimal"
                                        placeholder="Service Title"
                                        value={newService.name}
                                        onChange={(e) => setNewService({ ...newService, name: e.target.value })}
                                        required
                                    />
                                    <input
                                        type="number"
                                        className="form-input-minimal"
                                        placeholder="Amount (PKR)"
                                        value={newService.cost}
                                        onChange={(e) => setNewService({ ...newService, cost: e.target.value })}
                                        required
                                    />
                                    <button type="submit" className="btn-secondary-v2">
                                        Add to List
                                    </button>
                                </form>
                            </motion.div>

                            <motion.div className="panel-card-v2" variants={itemVariants}>
                                <h3><CreditCard size={18} /> Settlement</h3>
                                <div className="payment-controls-v2">
                                    <div className="control-item-v2">
                                        <label>Discount (%)</label>
                                        <input
                                            type="number"
                                            className="form-input-minimal"
                                            value={discount}
                                            onChange={(e) => setDiscount(Number(e.target.value))}
                                            min="0"
                                            max="100"
                                        />
                                    </div>
                                    <div className="control-item-v2">
                                        <label>Payment Method</label>
                                        <select
                                            value={paymentMethod}
                                            onChange={(e) => setPaymentMethod(e.target.value)}
                                            className="select-modern"
                                        >
                                            <option value="Cash">Cash</option>
                                            <option value="Credit Card">Credit Card</option>
                                            <option value="Online Transfer">Bank Transfer</option>
                                        </select>
                                    </div>
                                    <motion.button
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        className="btn-primary-v2"
                                        onClick={handleMarkPaid}
                                        disabled={balanceDue <= 0}
                                        style={{ opacity: balanceDue <= 0 ? 0.6 : 1, cursor: balanceDue <= 0 ? 'default' : 'pointer' }}
                                    >
                                        <CreditCard size={18} />
                                        {balanceDue <= 0 ? 'Paid in Full' : `Pay PKR ${balanceDue.toLocaleString()}`}
                                    </motion.button>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                                        <button className="btn-outline-v2" onClick={handlePrint}>
                                            <Printer size={16} /> Print
                                        </button>
                                        <button className="btn-outline-v2" onClick={() => alert('Sending to guest...')}>
                                            <Mail size={16} /> Email
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        </div>

                        <motion.div className="invoice-v2" variants={itemVariants}>
                            <div className="inv-header-v2">
                                <div className="hotel-info-v2">
                                    <h2>NextStay Hotel</h2>
                                    <p>45-G, Johar Town, Lahore</p>
                                    <p>Tel: +92 42 35123456</p>
                                </div>
                                <div className="inv-meta-v2">
                                    <h1>GUEST FOLIO</h1>
                                    <p><strong># INV-{invoice._id.slice(-6).toUpperCase()}</strong></p>
                                    <p>{new Date().toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</p>
                                    <div className={`inv-status-pill ${invoice.paymentStatus === 'paid' ? 'paid' : 'pending'}`}>
                                        {invoice.paymentStatus === 'paid' ? 'Settled' : 'Payment Due'}
                                    </div>
                                </div>
                            </div>

                            <div className="guest-details-v2">
                                <div>
                                    <p><User size={14} style={{ color: '#94a3b8', marginRight: '8px' }} /> <strong>Guest:</strong> {invoice.guestName}</p>
                                    <p><Home size={14} style={{ color: '#94a3b8', marginRight: '8px' }} /> <strong>Room:</strong> {invoice.room?.name || 'N/A'}</p>
                                </div>
                                <div className="text-right">
                                    <p><Calendar size={14} style={{ color: '#94a3b8', marginRight: '8px' }} /> <strong>Stay:</strong> {invoice.days} Days</p>
                                    <p style={{ fontSize: '0.85rem' }}>{new Date(invoice.checkIn).toLocaleDateString()} - {new Date(invoice.checkOut).toLocaleDateString()}</p>
                                </div>
                            </div>

                            <table className="inv-table-v2">
                                <thead>
                                    <tr>
                                        <th>Item Description</th>
                                        <th className="text-right">Total PKR</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td>Standard Accommodation ({invoice.days} nights)</td>
                                        <td className="text-right">{roomTotal.toLocaleString()}</td>
                                    </tr>
                                    {invoice.extraServices?.map(item => (
                                        <tr key={item.id}>
                                            <td style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                                {item.name}
                                                <button onClick={() => handleDeleteService(item.id)} style={{ border: 'none', background: 'transparent', color: '#ff4d4f', cursor: 'pointer', padding: '4px' }}>
                                                    <Trash2 size={14} />
                                                </button>
                                            </td>
                                            <td className="text-right">{item.cost.toLocaleString()}</td>
                                        </tr>
                                    ))}
                                    <tr style={{ borderTop: '2px solid #f1f5f9' }}>
                                        <td style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Subtotal</td>
                                        <td className="text-right">{subTotal.toLocaleString()}</td>
                                    </tr>
                                    <tr>
                                        <td style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Service Tax (10%)</td>
                                        <td className="text-right">{tax.toLocaleString()}</td>
                                    </tr>
                                    {discount > 0 && (
                                        <tr>
                                            <td style={{ color: '#10b981', fontSize: '0.85rem' }}>Discount ({discount}%)</td>
                                            <td className="text-right text-success">-{discountAmount.toLocaleString()}</td>
                                        </tr>
                                    )}
                                    <tr className="total-row-v2">
                                        <td>Grand Total</td>
                                        <td className="text-right">PKR {grandTotal.toLocaleString()}</td>
                                    </tr>
                                    {paidAmount > 0 && (
                                        <tr>
                                            <td style={{ color: '#10b981', fontSize: '1rem', fontWeight: 700 }}>Total Paid</td>
                                            <td className="text-right text-success" style={{ fontSize: '1rem', fontWeight: 700 }}>-PKR {paidAmount.toLocaleString()}</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>

                            <div className="inv-footer-v2">
                                <p>Thank you for choosing NextStay Hotel!</p>
                                <p style={{ fontSize: '0.75rem', marginTop: '0.5rem' }}>This is a computer generated invoice and does not require a signature.</p>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ReceptionBilling;
