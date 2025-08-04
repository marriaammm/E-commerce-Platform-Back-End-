require('dotenv').config();

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const userModel = require('./../models/user.model');
const paymentModel = require('./../models/payment.model');
const orderModel = require('../models/order.model');
const orderItemModel = require('../models/orderItem.model');
const cartModel = require('./../models/cart.model');
const cartItemModel = require('./../models/cartItem.model');
const catchAsync = require('./../utils/catchAsync');
const AppError = require('../utils/appError');



exports.createCheckoutSession = catchAsync(async (req, res, next) => {
    // 1. Get the order data from the request
    
    const order = await orderModel.findById(req.params.orderId);
    if (!order) {
      return next(new AppError('No order found with that ID', 404));
    }
    
    // 2. Verify if the order belongs to the user
    if (order.customerId.toString() !== req.user.id) {
        return next(new AppError('You are not authorized to checkout this order', 403));
    }
    
    // 3. Check if the order is already paid
    if (order.paymentStatus === 'completed') {
        return next(new AppError('This order has already been paid', 400));
    }

    // 4. Get the order items and prepare them for Stripe
    let taxRate = null;
    if(order.Tax > 0) {
        taxRate = await stripe.taxRates.create({
        display_name: 'Sales Tax',
        inclusive: false,
        percentage: order.Tax,
        });
    }

    const orderItems = await orderItemModel.find({ orderId: order._id }).populate('productId');
    lineItems = orderItems.map(item => {
        return {
            price_data: {
                currency: 'usd',
                product_data: {
                    name: item.productId.name,
                    description: item.productId.description,
                    images: [item.productId.images[0]],
                },
                unit_amount: item.price * 100,
            },
            quantity: item.quantity,
            tax_rates: taxRate? [taxRate.id] : [],
        };
    });

    // Add shipping and other fees as line items
    if (order.shippingFee > 0) {
      lineItems.push({
        price_data: {
          currency: 'usd',
          product_data: {
            name: 'Shipping Fee',
          },
          unit_amount: Math.round(order.shippingFee * 100),
        },
        quantity: 1,
        tax_rates: taxRate? [taxRate.id] : [],
      });
    }

    // 5. Get the user data from the order object
    const customer = await userModel.findById(order.customerId);
    
    // 6. Get the user's cart
    // const cart = await cartModel.findOne({ user: customer._id });
    
    // 7. Get the cart items
    // const cartItems = await cartItemModel.find({ cart: cart._id }).populate('product');
    
    // 8. Create checkout session
    const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: lineItems,
        customer_email: customer.email,
        client_reference_id: order._id.toString(),
        mode: 'payment',
        success_url: `${req.protocol}://${req.get('host')}/api/v1/users/${customer._id}/orders`,
        cancel_url: `${req.protocol}://${req.get('host')}/api/v1/users/${customer._id}/cart`,
        metadata: {
            orderId: order._id.toString(),
        }
    });

    // 9. Create a payment record
    await paymentModel.create({
        orderId: order._id,
        userId: order.customerId,
        method: 'stripe',
        amount: null,                     // Waiting for webhook
        currency: session.currency.toUpperCase(),
        status: 'Pending',
        transactionId: null              // Waiting for webhook
    });
    
    // 10. Send response
    res.status(200).json({
        status: 'success',
        session: {
          id: session.id,
          url: session.url
        }
    });
});



// Process Cash on Delivery orders
exports.processCashOnDelivery = catchAsync(async (req, res, next) => {
    // 1. Get the order data from the request
    const order = await orderModel.findById(req.params.orderId);
    if (!order) {
        return next(new AppError('No order found with that ID', 404));
    }

    // 2. Verify the user is the owner of the order
    if (order.customerId.toString() !== req.user.id) {
        return next(new AppError('You are not authorized to checkout this order', 403));
    }

    // 3. Check if the order is already paid
    if (order.paymentStatus === 'completed') {
        return next(new AppError('This order has already been paid', 400));
    }

    // 4. Update order payment method and status
    order.paymentMethod = 'COD';
    order.paymentStatus = 'pending';
    await order.save();

    // 5. Create a payment record for COD
    await paymentModel.create({
        orderId: order._id,
        userId: order.customerId,
        method: 'COD',
        amount: order.total,
        currency: 'USD',
        status: 'Pending',
        transactionId: `COD-${Date.now()}-${order._id.toString().substr(-6)}`
    });
    
    // 6. Send response
    res.status(200).json({
        status: 'success',
        message: 'Cash on delivery order processed successfully',
        data: {
            order
        }
    });
});

// Complete COD payment (for admin/sellers)
exports.completeCodPayment = catchAsync(async (req, res, next) => {
    // 1. Get the order data
    const order = await orderModel.findById(req.params.orderId);
    if (!order) {
        return next(new AppError('No order found with that ID', 404));
    }

    // 2. Verify the user is authorized (admin or seller of this order)
    const isSeller = order.sellerIds.some(id => id.toString() === req.user.id);
    if (req.user.role !== 'admin' && !isSeller) {
        return next(new AppError('You are not authorized to update this payment', 403));
    }

    // 3. Update the order payment status
    order.paymentStatus = 'completed';
    await order.save();

    // 4. Update the payment record
    const payment = await paymentModel.findOneAndUpdate(
        { orderId: order._id, method: 'COD' },
        { status: 'Completed' },
        { new: true }
    );

    if (!payment) {
        return next(new AppError('Payment record not found', 404));
    }
    
    // 5. Send response
    res.status(200).json({
        status: 'success',
        message: 'Cash on delivery payment marked as completed',
        data: {
            payment
        }
    });
});


// Webhook Handler for Stripe Payment Events
exports.stripeWebhook = catchAsync(async (req, res, next) => {
    const sig = req.headers['stripe-signature'];
    const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

    let event;

    try {
        event = stripe.webhooks.constructEvent(
            req.body, 
            sig, 
            endpointSecret
        );
    } catch (err) {
        return next(new AppError(`Webhook Error: ${err.message}`, 400));
    }

    // Handle different Stripe event types
    switch (event.type) {
        case 'checkout.session.completed':
            const session = event.data.object;
            await handleSuccessfulPayment(session);
            break;
        
        case 'checkout.session.async_payment_succeeded':
            const successSession = event.data.object;
            await handleSuccessfulPayment(successSession);
            break;
        
        case 'checkout.session.payment_failed':
            const failedSession = event.data.object;
            await handleFailedPayment(failedSession);
            break;
    }

    res.status(200).json({ received: true });
});

// Helper function to handle successful payment
async function handleSuccessfulPayment(session) {
    const orderId = session.metadata.orderId;
    
    // Find the order
    const order = await orderModel.findById(orderId);
    if (!order) {
        console.error(`Order not found: ${orderId}`);
        return;
    }

    // Update order status
    order.paymentStatus = 'completed';   ///////// Change status in order.model
    await order.save();

    // Modify Payment Record
    
    await paymentModel.findOneAndUpdate(
        { orderId: session.client_reference_id },
        {
          amount: session.amount_total / 100,
          transactionId: session.payment_intent,
          status: 'Completed'
        }
    );
}

// Helper function to handle failed payment
async function handleFailedPayment(session) {
    const orderId = session.metadata.orderId;
    
    // Find the order
    const order = await orderModel.findById(orderId);
    if (!order) {
        console.error(`Order not found: ${orderId}`);
        return;
    }

    // Update order status
    order.paymentStatus = 'failed';    ////////////////// modify order model status enums to include "failed"
    await order.save();

    // Modify Payment Record
    await paymentModel.findOneAndUpdate(
        { orderId: session.client_reference_id },
        {
          amount: session.amount_total / 100,
          transactionId: session.payment_intent,
          status: 'Failed'
        }
    );
}

// Retrieve Payment Details
exports.getPaymentDetails = catchAsync(async (req, res, next) => {
    const payment = await paymentModel.findOne({ 
        orderId: req.params.orderId 
    }).populate('orderId').populate('userId');

    if (!payment) {
        return next(new AppError('Order not found', 404))
    }

    res.status(200).json({
        status: 'success',
        data: payment
    });
});