function formatOrder(order) {
    return {
        _id: order._id,
        orderNumber: order.orderNumber,
        customerId: order.customerId,
        subtotal: order.subtotal,
        tax: order.Tax || order.tax, 
        shippingFee: order.shippingFee,
        total: order.total,
        orderStatus: order.orderStatus,
        paymentStatus: order.paymentStatus,
        paymentMethod: order.paymentMethod,
        trackingNumber: order.trackingNumber,
        notes: order.notes,
        sellerIds: order.sellerIds,
        discountApplied: order.discountApplied,
        shippingAddress: {
            street: order.shippingAddress?.street,
            city: order.shippingAddress?.city,
            governerate: order.shippingAddress?.governerate,
            zipCode: order.shippingAddress?.zipCode,
        },
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
        items: Array.isArray(order.items)
            ? order.items.map(item => ({
                _id: item._id,
                productId: item.productId,
                name: item.name,
                quantity: item.quantity,
                price: item.price,
                subtotal: item.subtotal
            }))
            : []
    };
}

module.exports = { formatOrder };
