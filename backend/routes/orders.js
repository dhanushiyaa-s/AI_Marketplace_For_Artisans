const express = require('express');
const {
    createOrder,
    getOrder,
    getMyOrders,
    getArtisanOrders,
    updateOrderStatus
} = require('../controllers/orders');
const { protect, authorize } = require('../middlewares/auth');

const router = express.Router();

router.use(protect); // All routes require authentication

router.route('/')
    .post(createOrder);

router.route('/my')
    .get(getMyOrders);

router.route('/artisan')
    .get(authorize('ARTISAN', 'admin'), getArtisanOrders);

router.route('/:id')
    .get(getOrder);

router.route('/:id/status')
    .put(authorize('ARTISAN', 'admin'), updateOrderStatus);

module.exports = router;
