const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
    artisan: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true
    },
    title: {
        type: String,
        required: [true, 'Please add a product title'],
        trim: true,
        maxlength: [100, 'Title can not be more than 100 characters']
    },
    // The description written by the AI (or directly by artisan if in English)
    description: {
        type: String,
        required: [true, 'Please add a description']
    },
    // Original description typed/spoken by the artisan
    originalDescription: {
        type: String
    },
    // Language of the original description
    originalLanguage: {
        type: String,
        enum: ['en', 'hi', 'kn', 'ta', 'te'],
        default: 'en'
    },
    // AI generated tagline for marketing
    aiTagline: {
        type: String
    },
    price: {
        type: Number,
        required: [true, 'Please add a price']
    },
    discount: {
        type: Number,
        default: 0
    },
    category: {
        type: mongoose.Schema.ObjectId,
        ref: 'Category',
        required: true
    },
    craftType: {
        type: String,
        required: true
    },
    materials: {
        type: [String]
    },
    dimensions: {
        length: Number,
        width: Number,
        height: Number,
        unit: {
            type: String,
            default: 'cm'
        }
    },
    weight: {
        value: Number,
        unit: {
            type: String,
            default: 'kg'
        }
    },
    stock: {
        type: Number,
        required: [true, 'Please add stock quantity'],
        default: 1
    },
    images: {
        type: [String], // Array of Cloudinary URLs
        required: true
    },
    isHandmade: {
        type: Boolean,
        default: true
    },
    isCustomMade: {
        type: Boolean,
        default: false
    },
    status: {
        type: String,
        enum: ['active', 'draft', 'out_of_stock'],
        default: 'active'
    },
    averageRating: {
        type: Number,
        min: [1, 'Rating must be at least 1'],
        max: [5, 'Rating must can not be more than 5']
    },
    totalReviews: {
        type: Number,
        default: 0
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Product', ProductSchema);
