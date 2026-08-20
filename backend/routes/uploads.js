const express = require('express');
const router = express.Router();
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const { protect } = require('../middlewares/auth');

const upload = multer();

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// @desc    Upload product image
// @route   POST /api/uploads
// @access  Private
router.post('/', protect, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload an image file.' });
    }

    // Verify Cloudinary credentials are set, otherwise use mock fallback
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      console.log('Cloudinary credentials missing in .env. Using simulated upload URL.');
      
      // Generate a simulated upload URL (using a beautiful unsplash image as mock)
      const mockImages = [
        'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&q=80&w=600',
        'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&q=80&w=600',
        'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&q=80&w=600',
        'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&q=80&w=600'
      ];
      const randomMock = mockImages[Math.floor(Math.random() * mockImages.length)];
      
      return res.status(200).json({
        success: true,
        url: randomMock
      });
    }

    // Real upload to Cloudinary
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder: 'kalakrit_products' },
      (error, result) => {
        if (error) {
          console.error('Cloudinary upload error:', error);
          return res.status(500).json({ success: false, message: 'Upload to Cloudinary failed.' });
        }
        res.status(200).json({
          success: true,
          url: result.secure_url
        });
      }
    );

    uploadStream.end(req.file.buffer);
  } catch (error) {
    console.error('Upload endpoint exception:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
