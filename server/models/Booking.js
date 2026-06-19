import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: false // Optional for walk-in bookings
    },
    room: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Room',
        required: true
    },
    checkIn: {
        type: Date,
        required: true
    },
    checkOut: {
        type: Date,
        required: true
    },
    guests: {
        type: Number,
        required: true,
        min: 1
    },
    totalPrice: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'cancelled', 'completed'],
        default: 'pending'
    },
    paymentMethod: {
        type: String,
        enum: ['card', 'hotel', 'Cash', 'Credit Card', 'Online Transfer', 'online'],
        default: 'hotel'
    },
    paymentStatus: {
        type: String,
        enum: ['pending', 'paid', 'refunded'],
        default: 'pending'
    },
    paidAmount: {
        type: Number,
        default: 0
    },
    discount: {
        type: Number,
        default: 0
    },
    extraServices: {
        type: Array,
        default: []
    },
    paidAt: {
        type: Date
    },
    guestName: {
        type: String,
        required: true
    },
    guestPhone: {
        type: String,
        required: true
    },
    guestIdNumber: {
        type: String,
        default: ''
    },
    arrivalTime: {
        type: String,
        default: ''
    },
    specialRequests: {
        type: String,
        default: ''
    },
    isReviewed: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

const Booking = mongoose.model('Booking', bookingSchema);

export default Booking;
