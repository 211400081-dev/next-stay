import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: false // Optional if it's a broadcast or system notification
    },
    title: {
        type: String,
        required: true
    },
    message: {
        type: String,
        required: true
    },
    type: {
        type: String,
        enum: ['info', 'warning', 'error', 'success'],
        default: 'info'
    },
    module: {
        type: String,
        enum: ['booking', 'maintenance', 'system'],
        default: 'system'
    },
    isRead: {
        type: Boolean,
        default: false
    },
    targetRoles: {
        type: [String],
        default: ['admin', 'reception']
    }
}, { timestamps: true });

const Notification = mongoose.model('Notification', notificationSchema);

export default Notification;
