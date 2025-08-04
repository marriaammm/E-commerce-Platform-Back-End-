const AppError = require('./appError');

exports.getOrderFilterByRole = user => {
    if (user.role === 'client') return { customerId: user.id };
    if (user.role === 'seller') return { sellerIds: user.id };
    return {}; 
};

exports.checkOrderAccess = (order, user, forUpdate = false) => {
    if (user.role === 'client' && order.customerId.toString() !== user.id) {
        throw new AppError('Access denied: Not your order', 403);
    }
    if (user.role === 'seller' && !order.sellerIds.includes(user.id)) {
        throw new AppError('Access denied: This order does not contain your products', 403);
    }
};

const ALLOWED = {
    admin: [
        'orderStatus',
        'paymentStatus',
        'trackingNumber',
        'deliveredAt',
        'notes',
        'shippingAddress',
        'discountApplied',
        'couponId'
    ],
    seller: ['orderStatus', 'trackingNumber', 'deliveredAt', 'notes'],
    client: ['shippingAddress', 'notes', 'paymentMethod']
};

exports.pickAllowedUpdateFields = (user, body) => {
    const keys = ALLOWED[user.role] || [];
    return Object.keys(body)
        .filter(k => keys.includes(k))
        .reduce((acc, key) => {
            acc[key] = body[key];
            return acc;
        }, {});
};

exports.validateOrderUpdate = (order, user, body) => {
    const status = body.orderStatus;
    if (status && status !== order.orderStatus) {
        const transitions = {
            pending: ['shipped', 'cancelled'],
            shipped: ['delivered', 'cancelled'],
            delivered: [],
            cancelled: []
        };

        if (user.role !== 'admin') {
            const allowed = transitions[order.orderStatus] || [];
            if (!allowed.includes(status)) {
                throw new AppError(
                    `Invalid status transition from ${order.orderStatus} to ${status}`,
                    400
                );
            }
        }

        if (status === 'delivered' && !order.deliveredAt) {
            body.deliveredAt = new Date();
        }
    }

    if (status === 'shipped' && !body.trackingNumber && !order.trackingNumber) {
        throw new AppError('Tracking number is required when marking order as shipped', 400);
    }

    if (user.role === 'client') {
        if (order.orderStatus !== 'pending') {
            throw new AppError(
                `Cannot modify order with status: ${order.orderStatus}. Only pending orders can be modified.`,
                400
            );
        }
        if (body.paymentMethod && order.paymentStatus === 'completed') {
            throw new AppError('Cannot change payment method after payment is completed', 400);
        }
    } else {
        if (['delivered', 'cancelled'].includes(order.orderStatus) && user.role !== 'admin') {
            throw new AppError(`Cannot modify order with status: ${order.orderStatus}`, 400);
        }
    }
};

exports.validateAddress = addr => {
    const { street, city, governerate, zipCode } = addr;
    if (!street || !city || !governerate || !zipCode) {
        throw new AppError(
            'Complete shipping address required (street, city, governerate, zipCode)',
            400
        );
    }
};

exports.validatePaymentMethod = method => {
    if (!['credit_card', 'COD'].includes(method)) {
        throw new AppError('Invalid payment method. Must be either credit_card or COD', 400);
    }
};
