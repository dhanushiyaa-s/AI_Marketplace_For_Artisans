const ArtisanProfile = require('../models/ArtisanProfile');
const User = require('../models/User');

// @desc    Get all artisans
// @route   GET /api/artisans
// @access  Public
exports.getArtisans = async (req, res, next) => {
    try {
        const artisans = await ArtisanProfile.find().populate('user', 'name profilePicture preferredLanguage');
        res.status(200).json({ success: true, count: artisans.length, data: artisans });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Get single artisan
// @route   GET /api/artisans/:id
// @access  Public
exports.getArtisan = async (req, res, next) => {
    try {
        const artisan = await ArtisanProfile.findById(req.params.id).populate('user', 'name profilePicture preferredLanguage');
        if (!artisan) {
            return res.status(404).json({ success: false, message: 'Artisan not found' });
        }
        res.status(200).json({ success: true, data: artisan });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Update artisan profile
// @route   PUT /api/artisans/:id
// @access  Private (Artisan only)
exports.updateArtisan = async (req, res, next) => {
    try {
        let artisan = await ArtisanProfile.findById(req.params.id);

        if (!artisan) {
            return res.status(404).json({ success: false, message: 'Artisan not found' });
        }

        // Make sure user is the artisan profile owner
        if (artisan.user.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'User not authorized to update this profile' });
        }

        artisan = await ArtisanProfile.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        res.status(200).json({ success: true, data: artisan });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
