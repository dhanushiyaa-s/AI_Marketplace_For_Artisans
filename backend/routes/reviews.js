const express = require('express');
const { createReview, getProductReviews } = require('../controllers/reviews');
const { protect } = require('../middlewares/auth');

const router = express.Router();

router.post('/', protect, createReview);
router.get('/product/:productId', getProductReviews);

module.exports = router;
