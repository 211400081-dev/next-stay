import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema({
    // General Information
    hotelName: { type: String, default: 'NextStay Hotel' },
    contactEmail: { type: String, default: 'admin@nextstay.com' },
    phone: { type: String, default: '+92 300 1234567' },
    currency: { type: String, default: 'PKR' },

    // Hotel Policies
    checkInTime: { type: String, default: '14:00' },
    checkOutTime: { type: String, default: '11:00' },
    taxRate: { type: Number, default: 16 },

    // Cancellation & Refunds
    payAtHotelLimit: { type: Number, default: 5 }, // Hours
    refundTier1Hours: { type: Number, default: 72 },
    refundTier1Deduction: { type: Number, default: 30 }, // Percentage
    refundTier2Hours: { type: Number, default: 48 },
    refundTier2Deduction: { type: Number, default: 50 }, // Percentage

    // Payment Methods
    enableStripe: { type: Boolean, default: true },
    enablePayPal: { type: Boolean, default: false },
    enableCash: { type: Boolean, default: true }
}, { timestamps: true });

const Settings = mongoose.model('Settings', settingsSchema);

export default Settings;
