import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    price: {
        type: Number,
        required: true,
    },
    rating: {
        type: Number,
        default: 0,
    },
    reviewCount: {
        type: Number,
        default: 0,
    },
    imageUrl: {
        type: String,
        required: true,
    },
    description: String,
    type: {
        type: String,
        enum: ['deluxe', 'suite', 'standard', 'family'],
        default: 'standard'
    },
    amenities: {
        type: [String],
        default: []
    },
    capacity: {
        type: Number,
        default: 2
    },
    floor: {
        type: Number,
        default: 1
    },
    status: {
        type: String,
        enum: ['Available', 'Booked', 'Occupied', 'Dirty', 'In Progress', 'Maintenance'],
        default: 'Available'
    },
    maintenanceIssue: {
        type: String,
        default: ''
    },
    maintenanceReportedAt: {
        type: Date
    },
    maintenanceReportedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    lastCleanedAt: {
        type: Date
    },
    lastCleanedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, { timestamps: true });

const Room = mongoose.model('Room', roomSchema);

export default Room;
