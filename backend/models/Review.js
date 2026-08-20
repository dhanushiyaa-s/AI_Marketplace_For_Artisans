const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.ObjectId,
        ref: 'Product',
        required: true
    },
    customer: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true
    },
    order: {
        type: mongoose.Schema.ObjectId,
        ref: 'Order',
        required: true
    },
    rating: {
        type: Number,
        required: [true, 'Please add a rating between 1 and 5'],
        min: 1,
        max: 5
    },
    text: {
        type: String,
        required: [true, 'Please add a review text']
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Prevent customer from submitting multiple reviews for the same product and order
ReviewSchema.index({ customer: 1, product: 1, order: 1 }, { unique: true });

module.exports = mongoose.model('Review', ReviewSchema);
