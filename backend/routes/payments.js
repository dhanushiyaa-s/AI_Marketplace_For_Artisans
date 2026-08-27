const express = require('express');
const { createPaymentIntent } = require('../controllers/payments');
const { protect } = require('../middlewares/auth');

const router = express.Router();

// All payment operations require authentication
router.use(protect);

router.post('/create-payment-intent', createPaymentIntent);

module.exports = router;
