import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    action: {
        type: String,
        required: true,
        enum: [
            'CANCEL_BOOKING',
            'STATUS_CHANGE',
            'REPORT_MAINTENANCE',
            'RESOLVE_MAINTENANCE',
            'CHECKOUT',
            'START_CLEANING',
            'COMPLETE_CLEANING',
            'AUTO_CANCEL_BOOKING',
            'UPDATE_GUEST_DETAILS'
        ]
    },
    targetId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true
    },
    targetType: {
        type: String,
        required: true,
        enum: ['Booking', 'Room']
    },
    details: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
    }
}, { timestamps: true });

const AuditLog = mongoose.model('AuditLog', auditLogSchema);

export default AuditLog;
