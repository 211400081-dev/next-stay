import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    userName: {
        type: String,
        required: true
    },
    room: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Room',
        required: true
    },
    booking: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Booking',
        required: true
    },
    ratings: {
        cleanliness: { type: Number, required: true, min: 1, max: 5 },
        comfort: { type: Number, required: true, min: 1, max: 5 },
        staff: { type: Number, required: true, min: 1, max: 5 },
        facilities: { type: Number, required: true, min: 1, max: 5 },
        value: { type: Number, required: true, min: 1, max: 5 }
    },
    averageRating: {
        type: Number,
        default: 0
    },
    comment: {
        type: String,
        required: true
    },
    aiSentiment: {
        type: String,
        enum: ['Positive', 'Negative', 'Neutral'],
        default: 'Neutral'
    },
    aiTags: [{
        type: String
    }],
    aiAnalysis: {
        type: String
    }
}, { timestamps: true });

// Calculate average rating before saving
reviewSchema.pre('save', function (next) {
    const ratings = this.ratings;
    const avg = (ratings.cleanliness + ratings.comfort + ratings.staff + ratings.facilities + ratings.value) / 5;
    this.averageRating = Math.round(avg * 10) / 10;
    next();
});

const Review = mongoose.model('Review', reviewSchema);

export default Review;
