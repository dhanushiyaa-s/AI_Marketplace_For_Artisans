const Review = require('../models/Review');
const Product = require('../models/Product');
const Order = require('../models/Order');
const ArtisanProfile = require('../models/ArtisanProfile');

// Helper to recalculate ratings for product & artisan
const updateRatings = async (productId) => {
    // 1. Recalculate Product rating
    const reviews = await Review.find({ product: productId });
    const totalReviews = reviews.length;
    let averageRating = 0;
    
    if (totalReviews > 0) {
        const sum = reviews.reduce((acc, item) => acc + item.rating, 0);
        averageRating = Number((sum / totalReviews).toFixed(1));
    } else {
        averageRating = 0;
    }

    const product = await Product.findByIdAndUpdate(productId, {
        totalReviews,
        averageRating: totalReviews > 0 ? averageRating : undefined
    }, { new: true });

    if (!product) return;

    // 2. Recalculate Artisan rating based on all reviews for all their products
    const artisanProducts = await Product.find({ artisan: product.artisan }).select('_id');
    const productIds = artisanProducts.map(p => p._id);

    const artisanReviews = await Review.find({ product: { $in: productIds } });
    const artisanTotalReviews = artisanReviews.length;
    let artisanAverageRating = 0;

    if (artisanTotalReviews > 0) {
        const sum = artisanReviews.reduce((acc, item) => acc + item.rating, 0);
        artisanAverageRating = Number((sum / artisanTotalReviews).toFixed(1));
    }

    await ArtisanProfile.findOneAndUpdate(
        { user: product.artisan },
        { 
            totalReviews: artisanTotalReviews, 
            averageRating: artisanTotalReviews > 0 ? artisanAverageRating : undefined 
        }
    );
};

// @desc    Create product review
// @route   POST /api/reviews
// @access  Private (Customer only)
exports.createReview = async (req, res, next) => {
    try {
        const { product, rating, text } = req.body;

        // Check if customer has a delivered order with this product
        const hasOrdered = await Order.findOne({
            customer: req.user.id,
            status: 'DELIVERED',
            'orderItems.product': product
        });

        if (!hasOrdered) {
            return res.status(400).json({
                success: false,
                message: 'You can only review products you have purchased and had delivered.'
            });
        }

        // Check if already reviewed this product from this specific order/purchase
        const existingReview = await Review.findOne({
            customer: req.user.id,
            product,
            order: hasOrdered._id
        });

        if (existingReview) {
            return res.status(400).json({
                success: false,
                message: 'You have already reviewed this product purchase.'
            });
        }

        const review = await Review.create({
            product,
            customer: req.user.id,
            order: hasOrdered._id,
            rating: Number(rating),
            text
        });

        // Update Product & Artisan ratings
        await updateRatings(product);

        res.status(201).json({
            success: true,
            data: review
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Get reviews for a product
// @route   GET /api/reviews/product/:productId
// @access  Public
exports.getProductReviews = async (req, res, next) => {
    try {
        const reviews = await Review.find({ product: req.params.productId })
            .populate('customer', 'name profilePicture')
            .sort('-createdAt');

        res.status(200).json({
            success: true,
            count: reviews.length,
            data: reviews
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
