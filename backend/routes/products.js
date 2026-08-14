const express = require('express');
const { getProducts, getProduct, createProduct, updateProduct, deleteProduct } = require('../controllers/products');
const { protect, authorize } = require('../middlewares/auth');

const router = express.Router();

router.route('/')
    .get(getProducts)
    .post(protect, authorize('ARTISAN', 'admin'), createProduct);

router.route('/:id')
    .get(getProduct)
    .put(protect, authorize('ARTISAN', 'admin'), updateProduct)
    .delete(protect, authorize('ARTISAN', 'admin'), deleteProduct);

module.exports = router;
