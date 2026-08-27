const stripe = require('stripe');

// @desc    Create Stripe PaymentIntent or mock clientSecret if key is missing
// @route   POST /api/payments/create-payment-intent
// @access  Private
exports.createPaymentIntent = async (req, res) => {
    try {
        const { amount } = req.body;

        if (!amount) {
            return res.status(400).json({ success: false, message: 'Please provide payment amount' });
        }

        const stripeKey = process.env.STRIPE_SECRET_KEY;
        if (!stripeKey) {
            console.log('Stripe Secret Key missing. Using sandbox mock response.');
            return res.status(200).json({
                success: true,
                clientSecret: 'mock_secret_' + Math.random().toString(36).substring(7),
                isSandbox: true
            });
        }

        const stripeClient = stripe(stripeKey);
        // Stripe expects amount in smallest currency unit (cents or paise)
        const paymentIntent = await stripeClient.paymentIntents.create({
            amount: Math.round(amount * 100),
            currency: 'inr',
            payment_method_types: ['card'],
            metadata: { integration_check: 'accept_a_payment' }
        });

        res.status(200).json({
            success: true,
            clientSecret: paymentIntent.client_secret,
            isSandbox: false
        });
    } catch (error) {
        console.error('Payment intent creation failed:', error.message);
        res.status(500).json({ success: false, message: error.message });
    }
};
