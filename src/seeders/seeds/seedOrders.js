const { Order, OrderItem } = require('../../models');
const { faker } = require('@faker-js/faker');

function calculateTotals(items, shippingFee = 50, taxRate = 0.14, discount = 0) {
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const tax = parseFloat((subtotal * taxRate).toFixed(2));
    const total = subtotal + tax + shippingFee - discount;
    return { subtotal, tax, shippingFee, total };
}

async function seedOrders(clients, sellers, products) {
    await Order.deleteMany({});
    await OrderItem.deleteMany({});
    console.log('🧹 Cleared Orders & OrderItems');

    if (!clients.length || !products.length || !sellers.length) {
        throw new Error('❌ Missing required data: clients, products, or sellers');
    }

    const createdOrders = [];

    for (let i = 0; i < 10; i++) {
        const customer = clients[i % clients.length];
        let shippingAddress = customer.addresses?.find(addr => addr.type === 'shipping');

        if (!shippingAddress || !shippingAddress.zipCode) {
            shippingAddress = {
                street: faker.location.streetAddress(),
                city: faker.location.city(),
                governerate: faker.location.state(),
                zipCode: faker.location.zipCode()
            };
        } else if (!shippingAddress.zipCode) {
            shippingAddress.zipCode = faker.location.zipCode();
        }

        const orderItems = [];
        const selectedProducts = faker.helpers.arrayElements(products, faker.number.int({ min: 2, max: 5 }));

        for (const product of selectedProducts) {
            const quantity = faker.number.int({ min: 1, max: 3 });
            orderItems.push({
                productId: product._id,
                quantity,
                price: product.price,
                name: product.name,
                subtotal: quantity * product.price
            });
        }

        const { subtotal, tax, shippingFee, total } = calculateTotals(orderItems);
        const orderNumber = faker.string.uuid().slice(0, 10).toUpperCase();

        const order = await Order.create({
            orderNumber,
            customerId: customer._id,
            subtotal,
            Tax: tax,
            shippingFee,
            total,
            shippingAddress,
            paymentMethod: faker.helpers.arrayElement(['credit_card', 'COD']),
            paymentStatus: faker.helpers.arrayElement(['pending', 'completed']),
            trackingNumber: faker.string.alphanumeric(10).toUpperCase(),
            orderStatus: faker.helpers.arrayElement(['pending', 'shipped', 'delivered']),
            notes: faker.lorem.sentence(),
            sellerIds: faker.helpers.arrayElements(sellers, 2).map(s => s._id),
            discountApplied: 0
        });

        for (const item of orderItems) {
            await OrderItem.create({
                ...item,
                orderId: order._id
            });
        }

        createdOrders.push(order);
    }

    console.log('✅ Orders and OrderItems seeded successfully');
    return createdOrders; 
}

module.exports = seedOrders;
