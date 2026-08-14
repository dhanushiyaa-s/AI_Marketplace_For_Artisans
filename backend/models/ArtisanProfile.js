const mongoose = require('mongoose');

const ArtisanProfileSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    craftCategory: {
        type: String,
        required: true
    },
    bio: {
        type: String,
        maxlength: 500
    },
    location: {
        type: String,
        required: true
    },
    yearsOfExperience: {
        type: Number
    },
    skills: {
        type: [String]
    },
    socialLinks: {
        facebook: String,
        instagram: String,
        website: String
    },
    gallery: {
        type: [String] // Array of Cloudinary URLs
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

module.exports = mongoose.model('ArtisanProfile', ArtisanProfileSchema);
