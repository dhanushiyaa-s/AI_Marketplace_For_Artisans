const express = require('express');
const { getArtisans, getArtisan, updateArtisan } = require('../controllers/artisans');
const { protect, authorize } = require('../middlewares/auth');

const router = express.Router();

router.route('/')
    .get(getArtisans);

router.route('/:id')
    .get(getArtisan)
    .put(protect, authorize('ARTISAN', 'admin'), updateArtisan);

module.exports = router;
