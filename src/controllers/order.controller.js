const Order = require('../models/order.model');
const OrderItem = require('../models/orderItem.model');
const Cart = require('../models/cart.model');
const CartItem = require('../models/cartItem.model');
const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');
const generateOrderNumber = require('../utils/generateOrderNumber');
const { getOrderFilterByRole, checkOrderAccess, pickAllowedUpdateFields, validateOrderUpdate, validateAddress, validatePaymentMethod } = require('../utils/orderUtils');
const { formatOrder } = require('../utils/formatOrder');

exports.getAllOrders = catchAsync(async (req, res, next) => {
    const filter = getOrderFilterByRole(req.user);
    const orders = await Order.find(filter)
        .sort('-createdAt')
        .lean();

    if (!orders.length) {
        return next(new AppError('No orders found', 404));
    }

    res.status(200).json({
        success: true,
        results: orders.length,
        data: orders.map(formatOrder)
    });
});

exports.getOrderById = catchAsync(async (req, res, next) => {
    const order = await Order.findById(req.params.id).lean();
    if (!order) throw new AppError('Order not found', 404);
    checkOrderAccess(order, req.user);

    const items = await OrderItem.find({ orderId: order._id }).lean();
    order.items = items;

    res.status(200).json({
        success: true,
        data: formatOrder(order) 
    });
});

exports.createOrder = catchAsync(async (req, res, next) => {
    console.log('creating order for user:', req.user);
    const userId = req.user._id;
    console.log('userId:', userId);
    const cart = await Cart.findOne({ userId });
    console.log('cart:', cart);
    if (!cart) throw new AppError('Cart not found', 404);

    const cartItems = await CartItem.find({ cartId: cart._id }).populate('productId');
    if (!cartItems.length) throw new AppError('Cart is empty', 404);

    const { shippingAddress, paymentMethod, notes, couponId } = req.body;
    if (!shippingAddress || !paymentMethod || notes == null) {
        throw new AppError('Missing required fields', 400);
    }

    validateAddress(shippingAddress);
    validatePaymentMethod(paymentMethod);

    const validItems = cartItems.filter(i => i.productId);
    if (!validItems.length) {
        throw new AppError('No valid products in cart', 400);
    }

    const subtotal = validItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const Tax = parseFloat((subtotal * 0.14).toFixed(2));
    const shippingFee = 50;
    const total = subtotal + Tax + shippingFee;

    const sellerIds = [
        ...new Set(validItems.map(i => i.productId.sellerId.toString()))
    ];

    const order = await Order.create({
        orderNumber: generateOrderNumber(),
        customerId: userId,
        subtotal,
        Tax,
        shippingFee,
        total,
        shippingAddress,
        paymentMethod,
        notes,
        sellerIds,
        couponId: couponId || null
    });

    const itemsPayload = validItems.map(item => ({
        productId: item.productId._id,
        orderId: order._id,
        quantity: item.quantity,
        price: item.price,
        name: item.productId.name,
        subtotal: item.price * item.quantity
    }));
    await OrderItem.insertMany(itemsPayload);

    await CartItem.deleteMany({ cartId: cart._id });
    await Cart.findByIdAndDelete(cart._id);

    res.status(201).json({
        success: true,
        message: 'Order created successfully',
        orderId: order._id,
        orderItems: itemsPayload.length
    });
});

exports.updateOrder = catchAsync(async (req, res, next) => {
    const { id } = req.params;
    const order = await Order.findById(id);
    if (!order) throw new AppError('Order not found', 404);
    checkOrderAccess(order, req.user,true);

    validateOrderUpdate(order, req.user, req.body);

    const updateData = pickAllowedUpdateFields(req.user, req.body);

    if (updateData.shippingAddress) validateAddress(updateData.shippingAddress);
    if (updateData.paymentMethod) validatePaymentMethod(updateData.paymentMethod);

    if (!Object.keys(updateData).length) {
        throw new AppError('No valid fields provided for update', 400);
    }

    const updated = await Order.findByIdAndUpdate(id, updateData, {
        new: true,
        runValidators: true
    }).lean();

    res.status(200).json({
        success: true,
        message: 'Order updated successfully',
        data: formatOrder(updated)
    });
});

exports.deleteOrder = catchAsync(async (req, res, next) => {
    const { id } = req.params;
    const order = await Order.findById(id);
    if (!order) throw new AppError('Order not found', 404);

    if (req.user.role === 'client') {
        checkOrderAccess(order, req.user);
        if (order.orderStatus !== 'pending') {
            throw new AppError(
                `Cannot delete order with status: ${order.orderStatus}. Only pending orders can be deleted.`,
                400
            );
        }
        const cancelled = await Order.findByIdAndUpdate(
            id,
            {
                orderStatus: 'cancelled',
                notes: order.notes
                    ? `${order.notes}\n[Cancelled by customer]`
                    : '[Cancelled by customer]'
            },
            { new: true, runValidators: true }
        ).lean();
        return res.status(200).json({
            success: true,
            message: 'Order cancelled successfully',
        });
    }

    if (req.user.role === 'admin') {
        await OrderItem.deleteMany({ orderId: id });
        await Order.findByIdAndDelete(id);
        return res.status(200).json({
            success: true,
            message: 'Order and associated items deleted permanently'
        });
    }

    throw new AppError('You are not allowed to delete orders', 403);
});
