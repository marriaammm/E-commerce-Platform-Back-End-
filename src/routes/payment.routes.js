const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');
const { protect, restrictTo } = require('../middlewares/auth');

// Create checkout session (for a specific order)
router.post('/checkout/:orderId', 
    protect, 
    restrictTo('client'), 
    paymentController.createCheckoutSession
);

// Process cash on delivery payment
router.post('/cod/:orderId',
    protect,
    restrictTo('client'),
    paymentController.processCashOnDelivery
);

// Complete a cash on delivery payment (admin/seller only)
router.patch('/cod/:orderId/complete',
    protect,
    restrictTo('admin', 'seller'),
    paymentController.completeCodPayment
);

// Stripe webhook (needs to be outside of protect middleware)
router.post('/webhook', 
    paymentController.stripeWebhook
);

// Get payment details for a specific order
router.get('/order/:orderId', 
    protect, 
    restrictTo('admin'),
    paymentController.getPaymentDetails
);

module.exports = router;