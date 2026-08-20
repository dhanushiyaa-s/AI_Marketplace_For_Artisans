const express = require('express');
const { getWishlist, addToWishlist, removeFromWishlist } = require('../controllers/wishlist');
const { protect } = require('../middlewares/auth');

const router = express.Router();

// Wishlist requires authentication
router.use(protect);

router.route('/')
    .get(getWishlist)
    .post(addToWishlist);

router.route('/:productId')
    .delete(removeFromWishlist);

module.exports = router;
